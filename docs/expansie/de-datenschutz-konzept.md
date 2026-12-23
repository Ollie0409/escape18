# Datenschutzerklärung für die Lektionen "Auf eigenen Beinen" und "Dein erstes Gehalt" (Entwurf)

Entwurf vom 23. Dezember 2026. Nicht freigegeben und nicht veröffentlicht. Alles in eckigen Klammern ist ein Platzhalter (Expansionsplan v2, Entscheidungen 3 und 6). Keine Rechtsberatung; vor der Veröffentlichung von einer Fachperson prüfen lassen.

## Wer ist verantwortlich?

[Name Stiftung], [Anschrift], Niederlande, eingetragen bei der Kamer van Koophandel unter [KvK-Nummer]. Fragen zum Datenschutz: [Projekt-E-Mail]. Weitere Angaben im Impressum.

## Was die Lektion sendet

Nichts. Die Lektion sendet keine Antworten, keine Namen, keine Klassencodes und keine Rückmeldungen an Escape 18 oder an andere. Lernende legen kein Konto an und geben keinen Namen ein. Die Lehrkraft muss nichts auswählen: In dieser Fassung gibt es nichts zu teilen.

## Was auf dem Gerät gespeichert wird

Die Lektion nutzt den Speicher des Browsers auf dem Gerät (localStorage und sessionStorage). Diese Daten bleiben auf dem Gerät und werden nirgendwohin gesendet.

| Was | Wo | Wie lange |
|---|---|---|
| Wo ein Team in der Lektion ist (Fall, Rätsel), damit es nach einer Störung weiterspielen kann | sessionStorage und localStorage | Bis zum Endcheck, bis der Tab geschlossen wird oder bis eine neue Lektion beginnt |
| Schlussbildschirm: Häkchen, eigene Frist und Plankarte (auch der kurze Text, den jemand dort eintippt) | sessionStorage | Nur in diesem Tab, höchstens eine Stunde |
| Endgegner: laufendes Spiel und Punkterekord (eine Zahl) | sessionStorage und localStorage | Das Spiel: bis der Tab geschlossen wird. Der Rekord: bis die Websitedaten gelöscht werden |
| Ton an oder aus | localStorage | Bis die Websitedaten im Browser gelöscht werden |
| Lesehilfe: gewählte Schriftgröße | sessionStorage | Bis der Tab geschlossen wird |
| Bildschirm der Lehrkraft: Klassencode, Uhr, ob die Lektion gestartet ist | localStorage | 3 Stunden nach der letzten Änderung; „Neuer Klassencode“ löscht es |

Es gibt keine Cookies. Die Lektion lädt keine Schriften, Skripte oder Bilder von anderen Websites. Diese Speicherung ist unbedingt erforderlich, damit die Lektion so funktioniert, wie Sie es mit dem Öffnen der Seite wünschen (§ 25 Abs. 2 Nr. 2 TDDDG; noch zu bestätigen). Löschen können Sie die Daten in den Einstellungen des Browsers (Websitedaten löschen).

## Was der Hoster sieht

Wer eine Webseite öffnet, sendet immer die IP-Adresse des Geräts und einige technische Angaben (Browser, Uhrzeit, aufgerufene Seite) an den Server, der die Seite ausliefert. Diese Lektion liegt bei [Hoster und Land]. Der Hoster speichert solche Protokolldaten [Frist], um den Dienst zu betreiben und zu schützen (Art. 6 Abs. 1 lit. f DSGVO). Mit dem Hoster besteht ein Auftragsverarbeitungsvertrag im Namen von [Name Stiftung]. Escape 18 nutzt diese Protokolle nicht, um Lernende zu verfolgen.

## Schule und Einwilligung

Die Lektion sammelt keine personenbezogenen Daten von Lernenden und fragt deshalb keine Einwilligung ab. Die Schule entscheidet, ob die Lektion im Unterricht genutzt wird.

## Ihre Rechte

Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung und Widerspruch (Art. 15 bis 21 DSGVO). Bei dieser Lektion speichern wir keine Daten über Sie. Sie können sich bei einer Datenschutz-Aufsichtsbehörde beschweren (Art. 77 DSGVO), zum Beispiel bei der Landesbeauftragten für Datenschutz und Informationsfreiheit Nordrhein-Westfalen (LDI NRW) oder bei der niederländischen Autoriteit Persoonsgegevens.

Stand: [Datum der Freigabe]

---

## Anmerkungen für Olivier (Niederländisch, nicht veröffentlichen)

- Bronnen (gelezen op 19 december 2026, gesetze-im-internet.de via de fetch-dienst): § 25 TDDDG (Telekommunikation-Digitale-Dienste-Datenschutz-Gesetz): opslaan op het toestel mag alleen met toestemming (Abs. 1), behalve als het "unbedingt erforderlich" is voor een dienst die de gebruiker uitdrukkelijk wil (Abs. 2 Nr. 2). Of localStorage voor voortgang en leeshulp daaronder valt, laten bevestigen.
- De lijst met opgeslagen gegevens komt uit de code van deze pagina (`tools/lesfabriek/src/engine/de-auf-eigenen-beinen.html.tpl`, sjabloon `nu-kopen-later-betalen`): geen eindbaas in deze les, dus geen record.
- Op het moment van schrijven staat de demo nog op GitHub Pages (VS), zonder verwerkersovereenkomst. Deze tekst klopt pas na de verhuizing naar een eigen domein bij een EU-hoster (plan 4.6, M4).
- Toezichthouder: de stichting is Nederlands, dus de Autoriteit Persoonsgegevens is de leidende toezichthouder; een Duitse leerling of school kan ook bij de LDI NRW klagen (art. 77 AVG). Laten bevestigen.
