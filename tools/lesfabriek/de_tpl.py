#!/usr/bin/env python3
"""de_tpl.py: write src/engine/de-auf-eigenen-beinen.html.tpl from src/engine/nu-kopen-later-betalen.html.tpl.

The hidden German demo de-auf-eigenen-beinen (Berufskolleg NRW, 11 Dec 2026) needs a German interface. The shared engine knows only
the nl and en tables, so this page gets its own template: a copy of nu-kopen-later-betalen.html.tpl with
  - a third language table `de` (pupil, teacher and print texts; the `site` part is not used on a lesson page and falls back to nl),
    TABLE = { nl, en, de }; the lesson sets "lang": "de", so German is its only language;
  - <html lang="de">, the loading, slow and noscript lines in German, German month names and "11. Dezember 2026" dates,
    decimal commas in the class results;
  - the read aid (Lesehilfe) in German, reading aloud with a German voice of the device;
  - no results logging: the endpoint is always empty, so the page sends nothing (no answers, no feedback); the teacher screen
    says so. the privacy link goes to the concept Datenschutzerklaerung de-auf-eigenen-beinen/datenschutz.html (Entwurf, with impressum.html; 19 Dec 2026);
  - the pointer label "Kijk hier" in the CSS says "Schau hier" (with the new style hashes in the CSP);
  - the inert meta e18-stop says 28, the stop minute of the lesson plan.
The existing templates are never edited. Run it again after a change to nu-kopen-later-betalen.html.tpl, then
make.py build de-auf-eigenen-beinen."""
import os, re, base64, hashlib

F = os.path.dirname(os.path.abspath(__file__))
SRC = f'{F}/src/engine/nu-kopen-later-betalen.html.tpl'
OUT = f'{F}/src/engine/de-auf-eigenen-beinen.html.tpl'

DE = r"""  const de = {
    langName: 'Deutsch', langLabel: 'Sprache',
    within: 'innerhalb von', srcLabel: 'Quelle:', srcH: 'Quellen', srcChecked: d => `geprüft am ${d}`, teacherNoteH: 'Für die Lehrkraft',
    consentChoice: 'Diese Lektion sendet nichts: keine Antworten, keine Namen.',
    checkEndLeadB: 'Jetzt noch ein paar andere Fragen. Danach seht ihr, was ihr vorher und nachher richtig hattet.', colResult: 'Eure Antwort',
    joinType: 'Öffnet diesen kurzen Link auf dem Handy oder Laptop:', joinCode: 'Gebt dann oben den Klassencode ein. Ein QR-Code geht auch.', qrExtra: 'Oder scannt den QR-Code. In diesem Link steckt der Klassencode schon:',
    shareQ: 'Antworten dieser Klasse ohne Namen an Escape 18 senden?', shareDoubt: 'Im Zweifel: Nein.', shareGain: 'Bei Ja bekommen Sie nach der Lektion einen Klassenbericht ohne Namen.', shareWhat: 'Escape 18 bekäme nur, welche Antworten die Gruppen wählen, wie lange sie brauchen und wie viele Hinweise sie nehmen. Nie Namen.',
    shareNoNote: 'Nein: Aus dieser Klasse wird nichts gesendet.', shareLocked: 'Die Lektion hat begonnen. Wollen Sie etwas ändern? Wählen Sie Neuer Klassencode.',
    chooseFirst: 'Wählen Sie zuerst oben Ja oder Nein. Dann bekommen Sie einen Klassencode, einen Link und einen QR-Code.',
    licenceA: 'Lehrmaterial: ', licenceName: 'CC BY-NC-SA 4.0', licenceB: '. Frei nutzbar und veränderbar, nicht kommerziell, mit Namensnennung.', licenceUrl: 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.de',
    disclaimer: (c, v) => `Lehrmaterial, keine Finanz- oder Rechtsberatung. Beträge geprüft am ${c}; nach dem ${v} können sie sich ändern.`,
    outdated: 'Achtung: Manche Beträge sind vielleicht nicht mehr aktuell.',
    paperBtn: 'Räume auf Papier (Lernende)', paperKeyBtn: 'Lösungen (Lehrkraft)', paperNote: 'Keine Geräte? Drucken Sie Räume auf Papier (Lernende): die Räume und Fragen für die Gruppen, ohne Lösungen und ohne Code. Drucken Sie Lösungen (Lehrkraft) einmal für sich. Auf Papier gibt es nach einer falschen Antwort keinen Tipp: Gehen Sie herum. Auf Papier wird nichts gesendet.', paperKeyH: 'Lösungen je Raum', paperKeyWarn: 'Nur für die Lehrkraft. Diese Seite nicht austeilen.', paperKeyCode: 'Code des Schlosses',
    paperIntro: 'Arbeitet in Gruppen. Lest die Dokumente, kreuzt die Antwort an und schreibt in jedem Raum die Ziffer auf. Eure Lehrkraft hat die Lösungen.', paperAnswer: 'Antwort:', paperMulti: 'Kreuzt alle richtigen Antworten an.',

    notTranslated: 'Diese Lektion ist noch nicht übersetzt. Die Aufgaben sind auf Niederländisch.',
    kind: { letter: 'Brief', table: 'Übersicht', chat: 'Nachrichten', listing: 'Anzeige', contract: 'Vertrag' },
    hardWords: 'Schwierige Wörter', letterFrom: f => 'Brief von ' + f, chatFrom: f => 'Nachrichten von ' + f, listingOf: f => 'Anzeige: ' + f, me: 'Du',
    notYet: 'noch nicht', digitsLabel: 'Ziffern für das Schloss',
    hudLock: 'Das Schloss', allDone: 'Alle Räume geschafft', roomOf: (i, n) => `Raum ${i} von ${n}`,
    consent: 'Escape 18 speichert nur, welche Antworten die Klasse wählt, nie Namen.', privacyMore: 'Datenschutz (Entwurf)',
    klasIs: 'Klasse', klasLabel: 'Klassencode', klasHelp: 'Er steht an der Tafel. Kein Code? Lasst das Feld leer.', klasErr: 'Dieser Code stimmt nicht. Schaut noch einmal an die Tafel oder lasst das Feld leer.',
    eyebrowStart: (n, m) => `Escape 18 · ${n} Räume · etwa ${m} Minuten`, roomsList: 'Die Räume', lockItem: n => `Das Schloss mit ${n} Ziffern`,
    howTitle: 'So geht es', rules: ['Spielt in eurer Gruppe an einem Bildschirm. Sprecht über jede Frage.', 'Falsch? Ihr bekommt einen Tipp und versucht es noch einmal.', 'Es zählt, wie viele Fragen ihr beim ersten Versuch richtig habt. Tempo zählt nicht.', 'Lest in Ruhe, eure Lehrkraft achtet auf die Zeit. Ihr kommt nicht weiter? Nehmt einen Hinweis.', 'Jeder Raum gibt euch eine Ziffer. Schreibt sie auf. Mit allen Ziffern öffnet ihr das Schloss.'],
    start: 'Start', forTeacher: 'Für die Lehrkraft', teacherHint: 'Lehrkraft? Öffnen Sie den Link für Lehrkräfte.',
    checkStart: 'Startcheck', checkEnd: 'Endcheck', checkStartH: 'Was wisst ihr schon?', checkEndH: 'Was wisst ihr jetzt?',
    checkStartLead: 'Beantwortet diese Fragen zusammen, bevor ihr in die Räume geht. Ihr seht noch nicht, was richtig ist. Ratet einfach.', checkEndLead: 'Dieselben Fragen wie am Anfang, in anderer Reihenfolge. Danach seht ihr, was ihr vorher und nachher richtig hattet.',
    chkErr: 'Wählt bei jeder Frage eine Antwort.', done: 'Fertig',
    roomN: i => 'Raum ' + i, firstQ: 'Zur ersten Frage', qOf: (i, n) => `Frage ${i} von ${n}`,
    good: 'Richtig!', goodNow: 'Jetzt richtig!', rightAns: 'Die richtige Antwort', nextQ: 'Nächste Frage', toDigit: 'Zur Ziffer dieses Raums',
    notGood: 'Noch nicht richtig.', showSpot: 'Zeig, wo es steht', toDocs: n => n === 1 ? 'Zum Dokument' : 'Zu den Dokumenten', toQ: 'Zurück zur Frage', introAgain: 'Die Einleitung dieses Raums noch einmal lesen', rulesH: 'Regeln', ruleH: 'Regel', ruleN: n => `Regel ${n}:`, tableScroll: x => `${x} (seitlich scrollen für die ganze Tabelle)`,
    ansSheetH: 'Lösungsblatt', hint: 'Hinweis:', hintBtn: 'Hinweis', tried: 'Schon versucht: ',
    answers: 'Antworten', answersMulti: 'Antworten, wählt mehr als eine', multiErr: 'Wählt zuerst eine oder mehrere Antworten.', check: 'Prüfen', and: ' und ',
    yourAnswer: 'Eure Antwort', inUnit: u => ` (in ${u})`, numErr: 'Gebt nur eine Zahl ein, zum Beispiel 1250 oder 12,50.',
    found: 'Geschafft!', thisDigit: 'Das ist die Ziffer', writeDown: 'Schreibt auf:', remember: 'Das nehmt ihr mit', toLock: 'Zum Schloss', nextRoom: 'Zum nächsten Raum',
    clueRetry: 'Lest den Hinweis noch einmal und schaut in die Dokumente.', yourDigits: 'Eure Ziffern', yourDigit: 'Eure Ziffer', digitOnly: n => n > 1 ? `Gebt nur die ${n} Ziffern ein.` : 'Gebt nur die Ziffer ein.', roomDone: 'Raum geschafft!',
    clueLead: n => n > 1 ? `Eure ${n} Ziffern für das Schloss sind ` : 'Eure Ziffer für das Schloss ist ',
    lockTitle: 'Öffnet das Schloss', lockIntro: 'Schreibt die Ziffern der Räume in eine Reihe, in der Reihenfolge der Räume.', digitN: i => 'Ziffer ' + i, lockGroup: 'Code des Schlosses',
    lockErr: 'Das ist nicht der Code. Prüft jede Ziffer.', lockOpen: 'Schloss öffnen', lockFound: 'Das sind die Ziffern je Raum:',
    roomItem: (i, t) => `Raum ${i}: ${t}`, nDigits: n => n > 1 ? n + ' Ziffern' : '1 Ziffer',
    won: 'Das Schloss ist offen!', statHints: 'Hinweise', statFirst: 'Beim ersten Versuch richtig', statFirstNote: 'ohne Hinweis', statFirstOf: (a, b) => `${a} von ${b} Fragen gelöst`,
    chkTitle: 'Euer Start- und Endcheck', beforeAfter: (a, b, c, d) => `Vorher: <b>${a} von ${b}</b> richtig. Nachher: <b>${c} von ${d}</b> richtig.`,
    colQ: 'Frage', colRight: 'Richtige Antwort', colBefore: 'Vorher', colAfter: 'Nachher', ok: 'richtig', wrong: 'falsch',
    takeTitle: 'Das nehmt ihr mit', talkTitle: 'Sprecht in eurer Gruppe darüber', planTitle: 'Mein Plan', planIntro: 'Jede Person wählt einen Moment und was sie dann tut. Du musst deinen Plan niemandem zeigen.',
    planCard: (w, t) => `Wenn ${w}, dann ${t}.`, planNote: 'Dieser Plan bleibt nur auf diesem Bildschirm. Er wird nicht gesendet und nicht gespeichert. Mach ein Foto oder drucke ihn, wenn du ihn behalten willst.',
    printPlan: 'Meinen Plan drucken', planAgain: 'Noch einen Plan machen', when: 'Wenn ...', then: 'dann ...', own: 'Oder schreib selbst, was du tust', ownHelp: 'Das bleibt auf diesem Gerät. Es wird nirgendwohin gesendet.',
    planErr: 'Wähle ein „Wenn“ und ein „dann“ oder schreib selbst, was du tust.', makePlan: 'Meinen Plan machen',
    detailH: 'Hintergrund und Quellen zu diesem Raum', faqH: 'Häufige Fragen', mboAsk: 'Fragen Sie die Klasse:', mboSrc: 'Quellen:',
    slipTitle: 'Mein nächster Schritt', slipBtn: 'Zettel drucken',
    revealH: 'So kommst du in diesen Beruf', bbBtn: 'Berufsblatt drucken', bbTitle: 'Berufsblatt',
    bbNote: label => `Gruppen auf Papier? ${label}: ein A4-Blatt je Gruppe. Es zeigt nach jedem Raum, welcher Beruf es war und wie man dorthin kommt. Nichts wird gespeichert oder gesendet.`,
    slipNote1: (label, copies) => `${label}: einer je A4-Seite. Wählen Sie beim Drucken die Zahl der Kopien: für 30 Lernende ${copies}. Nichts wird gespeichert oder gesendet.`,
    hideKernH: 'Nicht an der Tafel zeigen: Beruf und Weg',
    slipNote: (n, copies) => `Eine A4-Seite mit ${n} ${n === 1 ? 'Zettel' : 'Zetteln'} und Schnittlinien. Wählen Sie beim Drucken die Zahl der Kopien: für 30 Lernende ${copies}. Nichts wird gespeichert oder gesendet.`,
    slipPaper: 'Füll deinen Zettel auf Papier aus.', slipPaperMore: 'Das steht darauf:',
    slipScreenNote: 'Das wird nicht gespeichert und nicht gesendet.', slipScreenMore: 'Es bleibt nur auf diesem Bildschirm. Schreib es auch auf deinen Zettel oder mach ein Foto, denn wenn du den Bildschirm schließt, ist es weg.',
    pfbThanks: '<b>Danke!</b> Das hilft, die Lektion besser zu machen.', pfbTitle: 'Wie fandet ihr es?', fun: 'Wie viel Spaß hat die Lektion gemacht?', funLo: 'kein Spaß', funHi: 'viel Spaß',
    learned: 'Wie viel habt ihr gelernt?', learnedLo: 'nichts', learnedHi: 'viel', ofFive: v => `${v} von 5`, send: 'Senden', pfbNote: 'Nur eure Klicks werden gesendet, ohne Namen.', restart: 'Neu starten',
    qrLabel: 'QR-Code mit dem Link zu dieser Lektion', link: 'Link: ',
    fileNote: 'Das ist eine Datei auf diesem Computer, keine Webadresse. Ein QR-Code geht nur mit einer Webadresse. Die Lernenden öffnen die Lektion dann selbst und geben den Klassencode ein.',
    shareLine: 'Ergebnisse ohne Namen an Escape 18 senden: ', on: 'an', off: 'aus', privacy: 'Datenschutz (englisch)',
    shareNoConfig: 'Diese Lektion sendet nichts: keine Antworten, keine Namen, keine Rückmeldungen. Es gibt keine Konten, keine Cookies und keine Skripte von Dritten.', shareOffNote: 'Aus: Der Klassencode bleibt, aber aus dieser Klasse wird nichts gesendet. Der Link für Lernende endet jetzt auf &log=0.',
    digitForLock: 'Ziffer für das Schloss',
    paperDigit: (k, n) => n === 1 ? `Ziffer ${k} des Schlosses` : n === 2 ? `Ziffern ${k} und ${k + 1} des Schlosses` : `Ziffern ${k} bis ${k + n - 1} des Schlosses`,
    paperClue: x => x.replace(/^Das \d+\. Zeichen:\s+/, '').replace(/(^|[.?!]\s+)Gebt ([^.?!]+) ein\.\s*$/, '$1Schreibt $2 auf:'),
    timer: 'Klassen-Timer', chooseTime: 'Zeit wählen', min: d => d + ' Min.', pause: 'Pause', resume: 'Weiter', startTimer: 'Timer starten', reset: 'Zurücksetzen',
    fbH: 'Wie lief die Lektion?', fbLead: 'Füllen Sie das nach der Lektion aus. Es hilft, Escape 18 besser zu machen. Es dauert etwa eine Minute. Nur die ersten zwei Fragen sind Pflicht.', fbAgain: 'Würden Sie diese Lektion noch einmal halten?', fbJa: 'Ja', fbTwijfel: 'Weiß nicht', fbNee: 'Nein',
    fbUsed: 'Wie viel von der Lektion haben Sie genutzt?', fbHeel: 'Die ganze Lektion', fbKort: 'Eine kurze Fassung', fbDeels: 'Einen Teil', fbPupils: 'Zahl der Lernenden (freiwillig)', fbMinutes: 'Wie viele Minuten hat die Lektion gedauert? (freiwillig)',
    noNames: 'Nennen Sie keine Lernenden und keine Kolleginnen oder Kollegen.', fbWorked: 'Was hat gut funktioniert?', fbNotworked: 'Was würden Sie nächstes Mal anders machen?', max500: 'Höchstens 500 Zeichen.',
    fbErr: 'Füllen Sie die ersten zwei Fragen aus: noch einmal halten und wie viel genutzt.', sendNoConfig: 'Diese Fassung sendet nichts. Das Formular ist darum ausgeschaltet.',
    fbWhere: 'Ihre Rückmeldung geht an Escape 18. E-Mail-Adressen und Telefonnummern werden entfernt. Der Text in den Textfeldern wird 90 Tage nach Eingang gelöscht.', fbSend: 'Rückmeldung senden', fbNeeNote: 'Sie haben beim Senden Nein gewählt. Ihre Rückmeldung geht nur an Escape 18, wenn Sie das unten bestätigen. Der Klassencode dieser Klasse geht mit.', fbNeeOk: 'Ja, meine Rückmeldung an Escape 18 senden.', fbNeeErr: 'Sie haben beim Senden Nein gewählt. Kreuzen Sie das Feld an, wenn Ihre Rückmeldung trotzdem an Escape 18 gehen darf.', fbPay: 'Würde Ihre Schule für Extras etwas bezahlen? (freiwillig)', fbPay150: '150 € im Jahr', fbPay300: '300 € im Jahr', fbPayNiet: 'Nein', fbPayWeet: 'Weiß nicht', gateLead: 'Tippt auf Zeig, wo es steht, und lest diese Stelle gut. Dann seht ihr die richtige Antwort.', gateNoSpot: 'Lest die Regeln und das Dokument noch einmal. Dann seht ihr die richtige Antwort.', gateFirst: 'Tippt zuerst auf Zeig, wo es steht.', gateWait: 'Erst lesen. In 8 Sekunden seht ihr die Antwort.', gateShow: 'Richtige Antwort zeigen', gotDigit: 'gefunden', ctlTag: '(Kontrollfrage zu einem anderen Thema, zählt nicht. Diese Antwort erst nach der Nachbesprechung nennen.)', ctlPupil: '(Zusatzfrage, zählt nicht)', pStopLead2: 'Die Zeit ist um. Weiter zum Endcheck.', pStopLead2NoCheck: 'Die Zeit ist um. Weiter zum Schluss.', ctlLine: (a, b) => `Zusatzfrage (nicht Teil dieser Lektion): vorher ${a == null ? '-' : a ? 'richtig' : 'falsch'}, nachher ${b == null ? '-' : b ? 'richtig' : 'falsch'}. Eure Lehrkraft nennt die Antwort später.`, strookH: 'Für die Zählung in der Klasse', strookLine: (a, b, x, y) => `Fragen der Lektion vorher: 3 oder 4 richtig: ${a ? 'ja' : 'nein'}. Nachher: ${b ? 'ja' : 'nein'}.` + (x == null && y == null ? '' : ` Zusatzfrage vorher: ${x ? 'richtig' : 'falsch'}. Nachher: ${y ? 'richtig' : 'falsch'}.`), hardQ: 'Was war am schwierigsten?', hardOpt: '(ihr könnt das überspringen)', hards: { uitleg: 'Die Aufgabe war nicht klar', regels: 'Die Regeln oder Gesetze selbst', rekenen: 'Das Rechnen', samen: 'Zusammen an einem Bildschirm arbeiten', techniek: 'Das Gerät oder das Internet', niets: 'Nichts, es war leicht' }, buddy: 'Sagt euch gegenseitig eine Sache, die ihr euch merkt.', pfbDone: 'Eure Antworten sind fertig. Eure Lehrkraft muss dafür nichts tun.', syncOk: 'Senden: verbunden.', syncBad: 'Senden geht gerade nicht: Wählen Sie Nein, spielen Sie weiter und zählen Sie per Handzeichen.', syncWait: 'Senden: verbinde ...', typedNote: 'Lernende, die den Klassencode eintippen, bekommen keinen Hinweis, wenn die Zeit um ist. Mit dem QR-Code schon.', repMailBtn: 'Link zum Bericht an mich mailen', repMailSubj: x => `Klassenbericht: ${x}`, repMailBody: (x, u) => `Der Klassenbericht von ${x}:\n${u}\n\nDer Bericht zeigt nur Zahlen für die ganze Klasse, ohne Namen.`, verLine: v => `Lektionsversion ${v}.`, verChanges: 'Was hat sich geändert?', vsVer: v => `Lektionsversion: ${v}`, fbSecond: 'Was brauchen Sie, um diese Lektion ein zweites Mal zu halten?', fbSecondOpts: [['', 'Wählen (freiwillig)'], ['niets', 'Nichts, ich kann sie so noch einmal halten'], ['tijd', 'Mehr Zeit im Stundenplan'], ['ict', 'Geräte oder WLAN, die funktionieren'], ['aanpassing', 'Eine Anpassung für meine Klasse oder mein Fach'], ['akkoord', 'Zustimmung von Fachschaft oder Schulleitung'], ['anders', 'Etwas anderes']], fbColleague: 'Wer an Ihrer Schule würde das noch nutzen wollen?', fbColleagueOpts: [['', 'Wählen (freiwillig)'], ['mentoren', 'Andere Klassenleitungen'], ['vak', 'Kolleginnen und Kollegen in meinem Fach'], ['lob', 'Die Berufsorientierung'], ['sectie', 'Eine andere Fachschaft'], ['niemand', 'Niemand'], ['weetniet', 'Weiß ich nicht']], codeCheck: c => `Klassencode ${c}: Steht dieser Code an der Tafel?`, stopNotAll: 'Das Schloss geht erst auf, wenn ihr jeden Raum geschafft habt. Tippt unten auf den Knopf, um weiterzumachen.', roomsDone: (k, n) => `Ihr habt ${k} von ${n} Räumen geschafft.`, swap: 'Jetzt wechseln: Wer liest vor, wer tippt?', quickH: 'Früher fertig?', quickNote: 'Schreibt eure Antwort zusammen auf. Eure Lehrkraft bespricht sie.', quickTH: 'Früher fertig? (für Gruppen, die fertig sind)', quickQ: 'Frage:', quickA: 'Antwort:', fbDecOpts: [['', 'Wählen (freiwillig)'], ['teamleider', 'Bildungsgangleitung'], ['sectie', 'Fachschaft'], ['directie', 'Schulleitung'], ['ict', 'IT'], ['weetniet', 'Weiß ich nicht']],
    fbDecider: 'Wer entscheidet das an Ihrer Schule? (freiwillig)', fbDeciderNote: 'Wählen Sie eine Funktion. Es wird kein Name gespeichert.', fbQuote: 'Olivier darf mich später per E-Mail fragen, ob er einen Satz von mir verwenden darf. Das ist noch keine Erlaubnis, etwas zu veröffentlichen.', fbShare: 'Kennen Sie eine Kollegin oder einen Kollegen, für die das nützlich ist? Teilen Sie die Lektion:', fbShareLink: 'Lektion per E-Mail an eine Kollegin oder einen Kollegen', fbShareSubj: L => 'Kostenlose Lektion: ' + L, fbShareBody: (L, u) => 'Vielleicht etwas für Ihre Klasse: ' + L + ', eine kostenlose Lektion von Escape 18. Die Lernenden brauchen kein Konto.\n\n' + u, fbSent: '<b>Danke!</b> Ihre Rückmeldung wird an Escape 18 gesendet.', fbOffline: '<b>Sie sind offline.</b> Ihre Rückmeldung wird gesendet, sobald Sie wieder online sind.', radioHint: 'Mit den Pfeiltasten wählen oder klicken.',
    sheetTitle: t => t + ': Lösungsblatt', sheetCode: c => `Escape 18. Code des Schlosses: <b>${c}</b>`, colAns: 'Antwort', colWhy: 'Warum', chkHead: 'Start- und Endcheck',
    classCode: 'Klassencode', newCode: 'Neuer Klassencode (neue Klasse)', startLesson: 'Lektion starten', startNote: 'Tippen Sie auf Lektion starten. Dann sehen Sie den Klassencode, den kurzen Link und einen QR-Code für die Lernenden.', audMore: 'Mehr über diese Lektion',
    toPupil: 'Zum Bildschirm der Lernenden', tSub: (m, lv) => `Escape 18 · ${lv || 'Berufskolleg'} · Gruppen · ${m} Minuten`, startTitle: 'So starten Sie',
    steps: ['Öffnet den kurzen Link oben.', 'Gebt den Klassencode ein.', 'Spielt in eurer Gruppe an einem Bildschirm und tippt auf Start.'],
    planH: 'Stundenverlauf', goal: 'Ziel:', colMin: 'Min.', colWhat: 'Was', colHow: 'Wie', colLessonMin: 'Minute', colDur: 'Dauer', planRange: (a, b) => `${a} bis ${b}`, planDur: n => `${n} Min.`, planMoment: 'Moment', planTotal: n => `Gesamt: ${n} Minuten.`, tipH: 'Tipp für die Lehrkraft', careH: 'Achtsam sein', careTop: n => `Achtsam sein (${n} ${n === 1 ? 'Punkt' : 'Punkte'})`, needs: 'Sie brauchen:', print: 'Lösungsblatt drucken', discussH: 'Besprechung je Raum', core: 'Kernpunkt',
    showAnswers: 'Lösungen zeigen', lockCode: 'Code des Schlosses:', closeH: 'Abschluss', debriefNote: 'Die Gruppen sehen diese Fragen auf ihrem Schlussbildschirm:', teacherTitle: 'Für die Lehrkraft: ',
    noscript: 'Diese Lektion funktioniert nur mit eingeschaltetem JavaScript.',
    keyWarn: 'Nicht an der Tafel zeigen', keyWarnLong: 'Nicht an der Tafel zeigen. Öffnen Sie das nur auf Ihrem eigenen Bildschirm oder wenn die Tafel aus ist.', allAnswersH: 'Alle Lösungen und der Code des Schlosses',
    formN: f => 'Form ' + f, perRoomH: 'Je Raum: Kernpunkt und Lösungen', withinCard: w => `Ich mache das innerhalb von ${w}.`,
    stopBtn: 'Escape stoppen', stopUndo: 'Escape fortsetzen', stopH: 'Der Escape ist gestoppt',
    stopBoard: ['Tippt unten auf eurem Bildschirm auf Wir stoppen.', 'Habt ihr alle Ziffern? Gebt sie ein. Wenn nicht: Tippt auf Zum Endcheck.', 'Macht dann den Endcheck und euren Plan.'],
    stopBoardNoCheck: ['Tippt unten auf eurem Bildschirm auf Wir stoppen.', 'Habt ihr alle Ziffern? Gebt sie ein. Wenn nicht: Tippt auf Zum Schluss.', 'Macht dann euren Plan.'],
    stopTeacher: 'Lesen Sie den Code des Schlosses nicht vor. Sonst kann eine nächste Klasse das Schloss öffnen, ohne zu spielen.',
    weStop: 'Wir stoppen', weStopAsk: 'Sagt eure Lehrkraft, dass die Zeit um ist?', weStopSure: 'Seid ihr sicher? Eure Lehrkraft sagt, wann ihr stoppt.', weStopYes: 'Ja, wir stoppen', weStopNo: 'Nein, wir machen weiter', timeUp: 'Die Zeit ist um.', timeUpText: 'Macht in Ruhe fertig. Tippt auf Wir stoppen, wenn eure Lehrkraft es sagt.',
    pStopH: 'Ihr stoppt den Escape', pStopLead: 'Gut gemacht! Habt ihr alle Ziffern des Schlosses? Dann gebt sie unten ein.',
    pStopSkip: 'Zum Endcheck', pStopSkipNoCheck: 'Zum Schluss', pStopOr: 'Nicht alle Ziffern? Das ist in Ordnung. Macht direkt weiter.', pStopBack: 'Zurück zum Escape',
    wonStop: 'Gut gemacht!', wonStopNote: 'Die Zeit war um, darum habt ihr früher gestoppt. Unten seht ihr, was ihr mitnehmt.',
    recapH: 'Rückblick: die Fragen dieses Raums',
    resumeH: 'Ihr habt schon gespielt', resumeText: w => `Auf diesem Gerät ist ein Escape noch nicht fertig: ${w}. Macht dort weiter oder startet neu.`, resumeGo: 'Dort weitermachen', resumeNo: 'Neu starten',
    resumeAtCheckStart: 'beim Startcheck', resumeAtCheckEnd: 'beim Endcheck', resumeAtLock: 'beim Schloss', resumeAtRoom: (n, x) => `in Raum ${n}, ${x}`, resumeAtQ: (n, x, q) => `in Raum ${n}, ${x}, Frage ${q}`,
    openLead: 'Gut gemacht! Jetzt kommt der Endcheck.',
    keyGate: 'Das ist für die Lehrkraft. Nicht den Lernenden zeigen.', keyGateBtn: 'Ich bin die Lehrkraft: Lösungen zeigen', keyGateLabel: 'Nur für die Lehrkraft',
    loading: 'Laden …',
    resH: 'Ergebnisse der Klasse', resWait: 'Ergebnisse der Klasse werden geladen ...', resStart: (n, title) => `Beginnen Sie mit Raum ${n}, ${title}: Dort hatten die wenigsten Gruppen es beim ersten Versuch richtig.`,
    resDone: (a, b) => `${a == null ? 'Weniger als 3' : a} von ${b} Gruppen fertig.`, resFewRoom: 'Weniger als 3 Gruppen haben diesen Raum begonnen.', resHard: 'Schwierigste Frage:', resHardPct: p => `${p} % hatten sie beim ersten Versuch richtig.`,
    resWrong: 'Am häufigsten gewählte falsche Antwort:', resWrongN: n => n == null ? '(weniger als 3 Gruppen)' : n === 1 ? '(1 Gruppe)' : `(${n} Gruppen)`, resEmpty: 'Noch keine Antworten.',
    resCheck: (s, e, max) => `Startcheck im Schnitt ${s} von ${max}. Endcheck im Schnitt ${e} von ${max}.`,
    resFoot: time => `Nur die ganze Klasse zusammen, nie je Gruppe. Stand ${time}.`,
    resFew: 'Noch nicht genug Gruppen für eine Übersicht. Es braucht mindestens 3. Dieser Bildschirm versucht es alle 20 Sekunden neu.',
    resErr: 'Die Ergebnisse der Klasse lassen sich gerade nicht laden. Nutzen Sie die Fragen unter Besprechung je Raum.',
    resNo: 'Diese Lektion sendet nichts, darum gibt es keine Ergebnisse der Klasse. Nutzen Sie die Fragen unter Besprechung je Raum.',
    resRefresh: 'Ergebnisse neu laden',
    devNote: 'Dieses Gerät merkt sich, welche Lektionen Sie hier gestartet haben. Das bleibt auf diesem Gerät.', devForget: 'Dieses Gerät vergessen',
    confQ: 'Wie sicher seid ihr?', confOpt: 'Freiwillig.', confs: ['Geraten', 'Etwas', 'Sehr sicher'],
    wishQ: 'Zu welchem Thema wollt ihr als Nächstes eine Lektion?', wishOpt: 'Freiwillig. Wählt eins.',
    wishes: { zorgverzekering: 'Eine Krankenkasse wählen', abonnementen: 'Abos und Kleingedrucktes', verzekeringen: 'Andere Versicherungen, etwa Haftpflicht oder Reise', belasting: 'Steuern und Steuererklärung', budget: 'Mit dem Geld auskommen', anders: 'Etwas anderes',
      studiekeuze: 'Studium oder Ausbildung wählen', studiefinanciering: 'BAföG und BAB', wonen: 'Die erste eigene Wohnung', werk: 'Der erste Job und die Lohnabrechnung' },
    tOver: 'Die Zeit ist um: Stoppen Sie den Escape.',
    qsH: 'In 15 Minuten bereit', qsLead: 'Fünf Schritte zur Vorbereitung. Die Vorbereitungszeit läuft mit, so können Sie sie in den Stundenbericht schreiben.',
    qsLocal: 'Die Vorbereitungszeit bleibt nur auf diesem Bildschirm. Nichts wird gespeichert oder gesendet.', qsTimeK: 'Vorbereitungszeit', qsStart: 'Start', qsPause: 'Pause', qsGo: 'Weiter', qsReset: 'Zurücksetzen',
    qsStep: n => `Schritt ${n}`, qsStatus: (a, b) => `${a} von ${b} Schritten erledigt.`, qsFin: m => `Fertig. Vorbereitung: ${m} ${m === 1 ? 'Minute' : 'Minuten'}.`, qsOpenPupil: 'Bildschirm der Lernenden öffnen', qsToProj: 'Zur Tafelansicht',
    qsSteps: [['plan', 'Stundenverlauf und Kernpunkt je Raum lesen', 'Der Stundenverlauf steht unten. Unter Besprechung je Raum finden Sie den Kernpunkt jedes Raums. Damit leiten Sie das Gespräch nach dem Stopp.'],
      ['print', 'Lösungsblatt drucken', 'Das Lösungsblatt hat die Lösungen und den Code des Schlosses. Lesen Sie den Code nicht vor und zeigen Sie das Blatt nicht an der Tafel. Sonst kann eine nächste Klasse das Schloss öffnen, ohne zu spielen.'],
      ['paper', 'Räume auf Papier als Reserve drucken', 'Internet oder Geräte gehen nicht? Dann arbeiten die Gruppen auf Papier. Keine Reserve nötig? Dann haken Sie diesen Schritt selbst ab.'],
      ['link', 'Link testen', 'Öffnen Sie den Bildschirm der Lernenden in einem neuen Tab. Sehen Sie den Startbildschirm der Lektion? Dann funktioniert der Link. Dieser Test sendet nichts.'],
      ['board', 'Lektion starten und die Tafelansicht öffnen', 'Tippen Sie auf Lektion starten. Öffnen Sie dann die Tafelansicht: groß, mit Klassencode, QR-Code und Uhr.']],
    probH: 'Problem?', probBtn: 'Problem?', pending: n => n === 1 ? '1 Ergebnis noch nicht gesendet' : `${n} Ergebnisse noch nicht gesendet`,
    probs: [['join', 'Lernende kommen nicht in die Lektion', ['Lassen Sie den kurzen Link genau eintippen. Oder lassen Sie den QR-Code scannen.', 'Der Klassencode wird nicht angenommen? Feld leer lassen und auf Start tippen. Die Lektion geht auch ohne Klassencode.', 'Der Link geht auf einem Gerät nicht? Diese Gruppe spielt mit einer anderen Gruppe an einem Bildschirm.']],
      ['log', 'Senden funktioniert nicht', ['Diese Lektion sendet ohnehin nichts. Für die Lernenden ändert sich nichts.', 'Zählen Sie nach dem Stopp per Handzeichen, welcher Raum am schwierigsten war.', 'Nutzen Sie dann die Fragen unter Besprechung je Raum.']],
      ['paper', 'Kein Internet oder keine Geräte', ['Gruppen, die die Lektion schon offen haben, spielen einfach weiter. Laden Sie die Seite dann nicht neu.', 'Keine Geräte? Drucken Sie Räume auf Papier (Lernende), eins je Gruppe. Drucken Sie Lösungen (Lehrkraft) einmal für sich. Auf Papier wird nichts gesendet.', 'Auf Papier gibt es nach einer falschen Antwort keinen Tipp. Gehen Sie herum und helfen Sie, wo nötig.']],
      ['ready', 'Eine Gruppe ist früher fertig', ['Sie macht die Frage Früher fertig? auf dem Schlussbildschirm. Die Antwort steht auf diesem Bildschirm unter Früher fertig?.', 'Danach schreibt die Gruppe die Fragen unter Sprecht in eurer Gruppe darüber auf.']],
      ['stuck', 'Eine Gruppe kommt nicht weiter', ['Zeigen Sie auf den Knopf Hinweis bei der Frage.', 'Falsch? Die Gruppe bekommt einen Tipp, sieht, wo es steht, und versucht es noch einmal. Wieder falsch? Dann liest die Gruppe zuerst die Stelle; nach 8 Sekunden sieht sie die richtige Antwort mit Erklärung.', 'Zeigen Sie die Lösungen nicht an der Tafel. Sie stehen auf Ihrem gedruckten Lösungsblatt.']],
      ['lock', 'Das Schloss geht nicht auf', ['Das Schloss sagt, dass es noch nicht aufgeht. Prüfen Sie, ob die Ziffern in der Reihenfolge der Räume stehen.', 'Nach drei falschen Codes zeigt das Schloss die Ziffer jedes Raums.']]],
    projBtn: 'Tafelansicht', projBack: 'Zurück zum Bildschirm der Lehrkraft', projEyebrow: m => `Tafelansicht · ${m} Minuten`,
    projRules: ['Spielt in eurer Gruppe an einem Bildschirm.', 'Falsch? Ihr bekommt einen Tipp und versucht es noch einmal.', 'Es zählt, wie viele Fragen ihr beim ersten Versuch richtig habt. Tempo zählt nicht.', 'Ihr kommt nicht weiter? Nehmt einen Hinweis.', 'Schreibt jede Ziffer auf.'],
    projStopAt: m => `Stopp bei Minute ${m}`,
    projRoomsH: 'Räume mit Richtzeit', projUntil: c => `fertig bis ${c}`, projNote: 'Richtzeit: die Escape-Zeit gleich auf die Räume verteilt. Mit Esc zurück zum Bildschirm der Lehrkraft.',
    projNoteW: 'Richtzeit: die Escape-Zeit nach den Minuten je Raum verteilt. Mit Esc zurück zum Bildschirm der Lehrkraft.',
    projNoCode: 'Tippen Sie zuerst auf dem Bildschirm der Lehrkraft auf Lektion starten. Dann erscheinen hier Klassencode, Link und QR-Code.', projJoin: 'Öffnet', projJoinCode: 'und gebt oben den Klassencode ein.',
    vsH: 'Stundenbericht', vsLead: 'Machen Sie nach der Lektion einen kurzen Bericht für sich, die Fachschaft oder die Schule. Drucken Sie ihn oder wählen Sie beim Drucken Als PDF speichern.',
    vsLocal: 'Der Bericht bleibt nur auf diesem Bildschirm. Nichts wird gespeichert oder gesendet. Nennen Sie keine Lernenden.',
    vsDate: 'Datum', vsGroup: 'Klasse oder Bildungsgang', vsGroupHelp: x => `Zum Beispiel ${x || 'Fachklasse Kaufleute für Büromanagement, Unterstufe'}`, vsPupils: 'Zahl der Lernenden', vsPrep: 'Vorbereitung in Minuten', vsHard: 'Schwierig nach Handzeichen', vsHardHelp: 'Zahl der Lernenden je Raum. Freiwillig.', vsNote: 'Was haben Sie gesehen?', vsNoteHelp: 'Ein oder zwei Sätze, ohne Namen.',
    vsPrint: 'Stundenbericht drucken', vsPreview: 'So sieht der Bericht aus', vsResOn: 'Oben im Bericht stehen die Ergebnisse der Klasse: die ganze Klasse zusammen, ohne Antworten.', vsResOff: 'Noch keine Ergebnisse der Klasse auf diesem Bildschirm. Zählen Sie per Handzeichen.', vsResNee: 'Aus dieser Klasse wird nichts gesendet, darum gibt es keine Ergebnisse der Klasse. Zählen Sie per Handzeichen.', vsResNone: 'Diese Lektion sendet nichts, darum gibt es keine Ergebnisse der Klasse. Zählen Sie per Handzeichen.',
    vsTitle: t => `Stundenbericht Escape 18: ${t}`, vsLDate: d => `Datum: ${d}.`, vsLGroup: g => `Klasse: ${g}.`, vsLPupils: n => `Lernende: ${n}.`, vsLPrep: n => `Vorbereitung: ${n} ${n === 1 ? 'Minute' : 'Minuten'}.`,
    vsLRes: 'Ergebnisse der Klasse (ohne Namen, die ganze Klasse zusammen):', vsLPairs: (p, e) => `Gruppen: ${p}, am Ende: ${e == null ? 'weniger als 3' : e}.`, vsLLock: (o, r) => `Schloss offen: ${o == null ? 'weniger als 3' : o} von ${r} Gruppen am Schloss.`, vsLLockFew: 'Am Schloss: weniger als 3 Gruppen.',
    vsLRoom: (n, title, a, b) => b == null ? `Raum ${n}, ${title}: weniger als 3 Gruppen haben begonnen.` : `Raum ${n}, ${title}: ${a == null ? 'weniger als 3' : a} von ${b} Gruppen fertig.`, vsLHard: (q, p) => `Schwierigste Frage: ${q} (${p} % beim ersten Versuch richtig).`,
    vsLHands: 'Schwierig nach Handzeichen:', vsLHand: (n, title, k) => `Raum ${n}, ${title}: ${k} ${k === 1 ? 'Person' : 'Personen'}.`, vsLNoHands: 'Schwierig nach Handzeichen: nicht gezählt.',
    vsLNote: x => `Was die Lehrkraft gesehen hat: „${x}“`, vsLEnd: 'Dieser Bericht enthält keine Namen und keine Antworten von Lernenden. Er wurde auf diesem Gerät erstellt und nicht gesendet.',
    vsErrPupils: 'Geben Sie für die Zahl der Lernenden eine Zahl von 1 bis 60 ein.', vsErrPrep: 'Geben Sie für die Vorbereitung 1 bis 120 Minuten ein.', vsErrHand: (title, max) => `Für ${title}: Geben Sie 0 bis ${max} ein.`,
"""

# (old, new, count) exact replacements outside the tables
CODE = [
    ('<html lang="nl">', '<html lang="de">', 1),
    ('<meta name="e18-stop" content="32">', '<meta name="e18-stop" content="28">', 1),
    ('<main id="app" class="wrap"><p class="e18-loading" role="status">Laden…</p><p class="e18-slow">Werkt het niet? Gebruik Chrome of Edge. Lukt het niet? Op <a href="https://ollie0409.github.io/escape18/docenten/">de docentenpagina</a> staat per les een papieren versie.</p></main>',
     '<main id="app" class="wrap"><p class="e18-loading" role="status">Laden …</p><p class="e18-slow">Es geht nicht? Nutzen Sie Chrome oder Edge. Geht es immer noch nicht? Die Lehrkraft-Ansicht der Lektion hat die Räume auf Papier.</p></main>', 1),
    ('<noscript><p class="wrap">Deze les werkt alleen met JavaScript aan. Lukt het niet? Op <a href="https://ollie0409.github.io/escape18/docenten/">de docentenpagina</a> staat per les een papieren versie.</p></noscript>',
     '<noscript><p class="wrap">Diese Lektion funktioniert nur mit eingeschaltetem JavaScript.</p></noscript>', 1),
    ('  const TABLE = { nl, en };', '  const TABLE = { nl, en, de };', 1),
    # no logging on this page: every call of the logger is a no-op (see the logger's own comment: empty endpoint)
    ("  const endpoint = () => { const e = cfg().endpoint; return typeof e === 'string' && /^https:\\/\\/script\\.google(usercontent)?\\.com\\//.test(e.trim()) ? e.trim() : ''; };",
     "  const endpoint = () => ''; // de-auf-eigenen-beinen: this page never sends anything (no answers, no feedback)", 1),
    ("    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };",
     "    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],\n"
     "    de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'] };", 1),
    ("return `${d} ${(MONTHS[lang] || MONTHS.nl)[m - 1]} ${y}`; };", "return `${d}${lang === 'de' ? '.' : ''} ${(MONTHS[lang] || MONTHS.nl)[m - 1]} ${y}`; };", 1),
    ("return lang === 'nl' ? String(r).replace('.', ',') : String(r); };", "return lang !== 'en' ? String(r).replace('.', ',') : String(r); };", 1),
    ("  const privacyHref = () => '../privacy.html' + (lang === 'nl' ? '' : '?lang=' + lang);", "  const privacyHref = () => 'datenschutz.html'; // concept page of this demo (Entwurf, 19 Dec 2026)", 1),
    # read aid in German
    ("var NAMES = ['Leeshulp', 'Leeshulp: groot', 'Leeshulp: extra groot'];", "var NAMES = ['Lesehilfe', 'Lesehilfe: groß', 'Lesehilfe: extra groß'];", 1),
    ("bar.setAttribute('aria-label', 'Leeshulp');", "bar.setAttribute('aria-label', 'Lesehilfe');", 1),
    ("tg.textContent = 'Leeshulp';", "tg.textContent = 'Lesehilfe';", 1),
    ("tg.title = 'Tik voor grotere letters: groot, extra groot, dan weer normaal. Met Lees voor hoor je de tekst.';",
     "tg.title = 'Tippen für größere Schrift: groß, extra groß, dann wieder normal. Mit Vorlesen hörst du den Text.';", 1),
    ("sy.textContent = 'Lees voor'; sy.hidden = true;", "sy.textContent = 'Vorlesen'; sy.hidden = true;", 1),
    ("nt.textContent = 'Voorlezen werkt niet op dit apparaat. Gebruik de voorleesfunctie van het apparaat zelf.';",
     "nt.textContent = 'Vorlesen geht auf diesem Gerät nicht. Nutze die Vorlesefunktion des Geräts selbst.';", 1),
    ("function stop() { busy = false; sy.textContent = 'Lees voor';", "function stop() { busy = false; sy.textContent = 'Vorlesen';", 1),
    ("return /^nl/i.test(x.lang) && x.localService;", "return /^de/i.test(x.lang) && x.localService;", 1),
    ("t = 'Antwoord ' + k + ': ' + t;", "t = 'Antwort ' + k + ': ' + t;", 1),
]


def keys_of(js):
    """top-level keys of a table body (rough, for the completeness check)"""
    return set(re.findall(r"(?:^|[{,]\s*)([A-Za-z][A-Za-z0-9]*): ", js, re.M))


def main():
    s = open(SRC, encoding='utf-8', newline='').read()
    a = s.index('  const en = {')
    b = s.index('    site: {', a)
    en_keys = keys_of(s[a:b])
    de_keys = keys_of(DE)
    miss = sorted(en_keys - de_keys)
    assert not miss, f'de table misses keys: {miss}'
    assert '\u2014' not in DE and '\u2013' not in DE, 'dash in de table'
    end = s.index('  const TABLE = { nl, en };')
    s = s[:end] + DE + '  };\n' + s[end:]
    for old, new, n in CODE:
        c = s.count(old)
        assert c == n, f'{c}x (want {n}): {old[:80]!r}'
        s = s.replace(old, new)
    # the pointer label in the CSS ("Kijk hier") in German; the style hashes of the CSP then change too
    assert s.count('content:"Kijk hier"') == 3
    s = s.replace('content:"Kijk hier"', 'content:"Schau hier"')
    hashes = ["'sha256-" + base64.b64encode(hashlib.sha256(b.encode('utf-8')).digest()).decode() + "'"
              for _, b in re.findall(r'<style(\s[^>]*)?>(.*?)</style>', s, re.S)]
    m = re.search(r"style-src ((?:'sha256-[A-Za-z0-9+/=]+' ?)+);", s)
    assert m and len(m.group(1).split()) == len(hashes), 'style-src hashes'
    s = s[:m.start(1)] + ' '.join(hashes) + s[m.end(1):]
    open(OUT, 'w', encoding='utf-8', newline='').write(s)
    print(f'{OUT}: de table with {len(de_keys)} keys, {len(CODE)} code changes')


if __name__ == '__main__':
    main()
