# Die Chronik der vier Gefährten

Illustriertes D&D-Tagebuch von **Murtagh, Gamakichi, Heela und Asphodel**.

**Live-Website:** https://bernd8741.github.io/dnd-chronik/

## Projektstruktur

| Datei | Inhalt |
|---|---|
| `index.html` | Seitenaufbau und Navigation |
| `styles.css` | Fantasy-Design und mobile Darstellung |
| `app.js` | Kapitelwechsel, Charakterfenster, Zeitleiste, Bildgalerie und Audioplayer |
| `content.js` | Einzige Quelle für veröffentlichte Texte, Kapitelmetadaten, Audio- und Bildpfade |
| `assets/characters/` | Aktuelle Porträts von Murtagh, Gamakichi, Heela und Asphodel |
| `assets/chapters/<id>/` | Titelbilder, weitere Szenenbilder und optionale Hörfassungen |
| `assets/references/` | Verbindliche Referenzen zu Ashauch, Deltrana und Dungeon-Master-Eule |
| `assets/icons/favicon-32.png` | Website-Symbol |

Die öffentlichen Charakterprofile in `content.js` enthalten das Feld `backstory`: eine Liste bestätigter Vorgeschichts-Absätze. Sie werden im Charakterfenster angezeigt. Keine Geheimnisse oder unbestätigten Ereignisse hinzufügen.

Die veraltete Offline-Vorschau und das ursprüngliche ZIP-Archiv wurden aus dem aktuellen Repository entfernt. Ältere Stände sind weiterhin über die Git-Versionshistorie wiederherstellbar.

## Neue Kapitel hinzufügen
Schreibe nach jeder Session deinem ChatGPT-D&D-Chat, was passiert ist. ChatGPT kann daraus ein Kapitel und passende Szenenbilder machen und nach deiner Freigabe die passenden Dateien im verbundenen GitHub-Repository aktualisieren.

Bitte zu jeder neuen Spielsitzung das **tatsächlich bestätigte Datum** als `date: "YYYY-MM-DD"` eintragen. Das Datum erscheint automatisch in der Kapitelübersicht und im Kapitelkopf (Zeitstrahl ebenfalls). Für unbekannte Daten `date: null` beibehalten, niemals ein Datum erfinden.

Ein Kapitel in `content.js` hat Felder wie `id`, `label`, `title`, `subtitle`, `date` (YYYY-MM-DD), `time` (HH:MM), `session`, `inWorldDate`, `location`, `image`, `imageAlt`, `audio`, `images`, `summary` und `paragraphs`.

### Kapitelmedien (eine Quelle, keine Duplikate)
- Titelbild: `assets/chapters/<id>/cover.webp` und in `content.js` unter `image` referenzieren.
- Weitere Illustrationen: `assets/chapters/<id>/szene-01.webp` usw. und als `images: [{src: "assets/chapters/<id>/szene-01.webp", alt: "Motiv", caption: "Bildunterschrift"}]` eintragen. Für Kapitel I erscheinen sie chronologisch im Text; andere Kapitel können weiterhin die Galerie verwenden.
- Hörfassung: `assets/chapters/<id>/erzaehlung.mp3` (möglichst kompakt für Sprache). Erst nach dem **tatsächlichen Upload** der MP3 `audio: "assets/chapters/<id>/erzaehlung.mp3"` setzen. Solange keine Audiodatei vorliegt, `audio: null` belassen; dann erscheint kein leerer Player.
- Der Audioplayer unterstützt Pausieren, Spulen und Download. Beim Kapitelwechsel stoppt die alte Hörfassung. Keine automatischen Audiodateien oder Platzhalterlinks erzeugen.
- Texte bleiben ausschließlich in `content.js`, bestätigte Spielereignisse im Branch `kampagnenstatus` in `Kampagnenstatus.md`. Nicht als weitere Kapiteltextkopien in Medienordnern ablegen.
- MP3 möglichst klein halten; die Dateigrößen und GitHub-Pages-Grenzen im Blick behalten. Keine Musik oder Klangeffekte ohne die erforderlichen Nutzungsrechte veröffentlichen.

**Aktueller Stand:** Prolog und Kapitel I besitzen Titelbilder. Kapitel I enthält acht freigegebene Szenenbilder. Die Würdigung des Dungeon Masters ist im Inhaltsverzeichnis als eigener Balken verfügbar. Die Hörfassung des Prologs liegt unter `assets/chapters/prolog/erzaehlung.mp3`; Kapitel I besitzt die freigegebene Original-Hörfassung vom 11. Dezember 2026 (`assets/chapters/kapitel-01/erzaehlung.mp3`, 11:26 Min., MP3 mit 192 kbit/s).

## Klassischer Lesemodus

Der Website-Leser verwendet ausschließlich die klassische Scroll-Ansicht. Der frühere Buchmodus mit Umblättern wurde auf Wunsch entfernt.

- Szenenbilder erscheinen bei Kapitel I chronologisch **zwischen den passenden Textabsätzen**; die Platzierung wird in `content.js` über `images[].afterParagraph` (0-basiert) und `inlineImages: true` festgelegt.
- Das bestehende Tavernenbild bleibt das Titelbild von Kapitel I. Die frühere Tavernen-Auftaktgeschichte ist als kurzer Einstieg in Kapitel I integriert; es gibt keinen separaten Platzhalter-Auftakt mehr.
- Der Text `Der Hüter der Geschichten` samt Eulenbild erscheint über `website.dmTribute` als aufklappbarer, kapitelunabhängiger Balken direkt unter der Überschrift des Inhaltsverzeichnisses.
- Das Bildarchiv unter `assets/references/` ist in `assets/references/README.md` dokumentiert.
- Die Hörfassung bleibt bei fehlendem Audio deaktiviert (`audio: null`).

## Design-Änderungen
Schicke einen Screenshot mit gewünschter Änderung direkt im Chat. Für größere Umbauten erst einen **Entwurf** (Vorschau oder separater Branch) erstellen; Veröffentlichung erst nach Bestätigung. GitHub bewahrt frühere Versionen auf.

## Veröffentlichung
GitHub Pages veröffentlicht automatisch Änderungen auf `main` aus dem Stammverzeichnis; der Link bleibt unverändert. ZIP-Uploads sind nicht mehr erforderlich.

## App-Icon und Installation auf dem Handy

Für iPhone (Safari: Teilen → Zum Home-Bildschirm) und Android (Chrome: Menü → App installieren / Zum Startbildschirm hinzufügen) ist das **rote Drachenlogo mit goldenem W20** als Icon eingebunden.

- `manifest.webmanifest`: Name, Start-URL und eigenständige Darstellung der installierten Website; die Installation startet unter `/dnd-chronik/`.
- `assets/icons/apple-touch-icon.png`: iOS-Startbildschirm, 180 × 180.
- `assets/icons/app-icon-192.png` und `assets/icons/app-icon-512.png`: allgemeine Android-/PWA-Icons.
- `assets/icons/app-icon-maskable-512.png`: Icon mit Sicherheitsrand für Android-Symbolmasken.
- `assets/icons/favicon-32.png`: kleines Browser-Tab-Symbol.

Wenn bereits ein früheres Startbildschirm-Symbol existiert, muss es gegebenenfalls vom Startbildschirm entfernt und die Website erneut hinzugefügt werden, damit das neue Icon erscheint. Die Website bietet keine installierte Offline-Funktion; hierfür wurde kein Service Worker ergänzt.

## Datenschutz / Spoiler
Dieses Repository und die Website sind **öffentlich**. Geheime Charakterinformationen, unveröffentlichte Handlungsdetails und persönliche Daten gehören nicht in die Website-Dateien.

## Eine eindeutige Quelle je Aufgabe

- `main` ist **ausschließlich** die öffentliche Website mit `content.js` als Quelle für veröffentlichte Charakterprofile, Kapitel und Bilder.
- [`kampagnenstatus`](https://github.com/bernd8741/dnd-chronik/tree/kampagnenstatus) enthält **nur** `Kampagnenstatus.md` und seine Anleitung. Hier werden tatsächliche Spielereignisse, NSC, Beute, Quests und Fortschritte fortgeschrieben. Niemals eine zweite Website dort pflegen.
- Aktuelle bestätigte **Charakterbögen und Referenzbilder** liegen als Projektdateien in ChatGPT; die Website zeigt nur kurze, freigegebene Auszüge. Bei Änderungen an Charakterwerten zuerst den neuesten bestätigten Charakterbogen prüfen. Keine eigenständigen Website-/Statuskopien der PDF-Charakterbögen führen.
- Der Branch `copilot/dnd-abenteuertagebuch` ist ein **veralteter Entwurf** und kein maßgeblicher Kampagnen- oder Veröffentlichungsstand.
- **Sicherheit:** Das ganze Repository, auch `kampagnenstatus`, ist öffentlich einsehbar. Keine DM-Geheimnisse in die Website oder andere Veröffentlichungen übernehmen.

## Stand des Tagebuchs
Der Prolog und das freigegebene **Kapitel I** (Auftakt der vier Gefährten in einer Taverne) sind veröffentlicht. Die Porträts aller vier Gefährten sind eingebunden. Asphodels öffentliches Profil bleibt spoilerfrei. Gamakichis aktuelle verbindliche Bildreferenz ist `assets/characters/gamakichi.webp`; das vorherige Bild wurde ersetzt. Das aktuelle Tavernen-Gruppenbild liegt unter `assets/chapters/kapitel-01/cover.webp` (alter Beispielentwurf in der Git-Historie).


## Gruppeninventar, Münzwechsel und Handel (Version 2)

Die Website enthält eine fest angezeigte Navigation (**Chronik**, **Charaktere**, **Inventar**).
Unter **Inventar** lassen sich persönliche Rucksäcke von Murtagh, Gamakichi,
Heela und Asphodel sowie ein gemeinsamer **Gruppenrucksack mit Gruppenkasse** auswählen.

- In jedem Rucksack: Gegenstände mit Anzahl und **Plus/Minus**; neue Gegenstände
  inklusive Kategorie/Notiz anlegen und bestehende löschen.
- **Fünf D&D-2024-Münzsorten:** Kupfer (KM), Silber (SM), Elektrum (EM), Gold (GM),
  Platin (PM). Der Gesamtwert in Gold wird automatisch berechnet:
  1 PM = 10 GM; 1 GM = 2 EM = 10 SM = 100 KM.
- **Keine Speichern-Taste**: Jeder Klick ist eine einzelne, atomare Datenbankaktion.
  Die App lädt den gemeinsamen Stand regelmäßig (etwa alle 3,5 Sekunden).
  Bei Netzwerkproblemen wird nicht heimlich lokal weitergebucht.
- **Keine Benutzerkonten** für Spieler. Stattdessen erhalten sie EINMAL einen
  privaten Gruppen-Einladungslink, der auf dem Gerät gespeichert wird.
  **Jeder, der diesen Link kennt, darf alle Bestände bearbeiten.**
  Es gibt zunächst keine Rollen- oder Einzelspielerberechtigungen.
- Die verbindlichen Charakterbilder kommen aus bestehenden
  `assets/characters/*.webp` – die UI-Vorschau ist kein neues Charakterporträt.
- Die UI verwendet zusätzlich `inventory-theme.css` für den dunkelgrün-goldenen
  Look des freigegebenen Entwurfs und `assets/icons/group-pack.svg` für das
  passgenaue Gruppenrucksack-Symbol. Die Auswahl der fünf Rucksäcke ist
  auf kleinen Displays horizontal scrollbar, ohne die Münz- und Gegenstandskarten
  aus dem Bildschirm zu schieben.
- Persönliche Anfangsausrüstung und Münzen sind aus den bestätigten
  Charakterbögen als **Startwerte** übernommen. Das ist nicht automatisch
  der zuletzt gespielte Stand. Die Gruppenkasse startet leer;
  Gruppenbeute wurde nicht erfunden.
- Die veröffentlichte Website bleibt weiterhin auf GitHub Pages.
  Veränderungen im Inventar müssen **nicht** über neue GitHub-Commits laufen.


### Erweiterungen der zweiten Version (20. Dezember 2026)

- Live-Datenbank: Supabase-Projekt **D&D Chronik – Gruppeninventar**, Region `eu-central-1`; Browser-Konfiguration ausschließlich über den öffentlichen Publishable Key in `inventory-config.js`. Die Gruppen- und DM-Codes sind **niemals** in GitHub abzulegen.
- Jeder Gegenstand hat Kategorie, editierbares Symbol, optionale Beschreibung, optionalen Träger und Questgegenstand-Kennzeichnung. Kategorien können neu angelegt und als Untergruppen gefiltert werden; Gruppen-/persönliche Inventare sind getrennt und Gegenstände können übertragen werden.
- **Questgegenstand:** Die bestätigte blaue, leicht faulige Drachenschuppe (Kapitel I) wird im Gruppeninventar geführt, von Gamakichi getragen. Questgegenstände sind vor direktem Löschen und Übertragen geschützt.
- **Münz-Wechselstube:** Exakter Werterhalt in der Datenbank durch atomare Umrechnung zwischen KM/SM/EM/GM/PM. Unter jeder Münzsorte gibt es ↘/↗ zum Kleiner-/Größerwechseln, darunter einen frei wählbaren Münzwechsler. Bei Käufen werden Münzen und Wechselgeld serverseitig im gleichen Vorgang verrechnet.
- **Handel:** Neuer Reiter neben `Rucksack`. Händler können im DM-Modus mit Name, Beschreibung, öffentlich erreichbarer **HTTPS-Bildadresse**, Verkaufspreis in GM/SM/KM und begrenztem Warenbestand angelegt werden. Eine Kauffunktion aktualisiert Bestände, Geldbeutel und Handelsvorrat transaktionssicher.
- **DM-Zugang:** Separater geheimer Einladungslink `#dm=<code>`; kein Benutzerkonto. Der Gruppenlink `#gruppe=<code>` bleibt ebenfalls erforderlich, um als Spieler einzukaufen. Der Code ist ein Besitznachweis und darf nicht öffentlich geteilt werden.
- **Leseschrift:** `inventory-upgrade.css` und `reader-settings.js` gestalten Murtaghs Erzählung mit normalgewichtiger Buchschrift, längeren Zeilenabständen und lokal gespeicherter A−/A+-Einstellung.
- Backend: `supabase/inventory_setup.sql` + `supabase/inventory_v2.sql` + `supabase/icon_seed.sql` (einmalige Auswahl passender Startausrüstungs-Symbole, ohne später angepasste Icons zu überschreiben). Die Daten werden nicht als GitHub-Commits bei jedem Klick gespeichert.
- Händlerporträts: Der DM kann eine HTTPS-Bildadresse angeben **oder direkt PNG/JPG/WebP bis 4 MB hochladen**. Für den geschützten Bild-Upload dient die Edge Function `chronik-merchant-upload` und der öffentliche Supabase-Storage-Bucket `chronik-merchant-portraits`; der DM-Code wird serverseitig geprüft. Öffentlich hochgeladene Händlerbilder sind für Websitebesucher sichtbar.
- Echtgeld- oder Anmeldesysteme sind **nicht** Bestandteil der App.

### Automatische öffentliche Gruppenverbindung (ab 20.12.2026)

Auf ausdrücklichen Wunsch startet `#inventar` jetzt **immer direkt mit der gemeinsamen Supabase-Verbindung**, auch bei neuen Besuchern, ohne Gruppenlink und ohne Login. Der Client verwendet den öffentlichen Standardgruppencode aus `inventory-config.js`, lädt alle 73 gespeicherten Gegenstände sowie sämtliche Gruppen-/Charaktergeldbeutel und schaltet Bearbeitung frei. Die blaue Drachenschuppe ist beim **Gruppenrucksack** hinterlegt, getragen von Gamakichi. Die Gruppenkarte ist zweizeilig als „Gruppen / Rucksack“ gesetzt.

**Sicherheitsentscheidung:** Da diese Website öffentlich ist, können damit **alle Besucher** die Gruppeninventare und Münzen lesen und verändern. Der separate DM-Code bleibt privat und ist **nicht** Teil der Websitekonfiguration. Um Inventaränderungen später wieder auf ausgewählte Mitspieler zu beschränken, muss der öffentlich gewordene Gruppencode rotiert und die Auto-Verbindung abgeschaltet werden.

### Gemeinsame Speicherung – Einrichtung (bereits vorgenommen)

**Aktueller Stand:** Das Supabase-Projekt und die Datenbankfunktionen sind eingerichtet. Ohne privaten Gruppenlink bleibt die Ansicht absichtlich schreibgeschützt. Mit dem Link werden gemeinsame Buchungen aktiviert.

1. In Supabase ein Projekt verbinden; über den verbundenen Supabase-Zugang
   das SQL aus `supabase/inventory_setup.sql` ausführen.
2. In `inventory-config.js` **nur** `projectUrl` und den öffentlichen
   Supabase-Publishable-/Anon-Key hinterlegen. **Niemals den Service-Role-Key!**
3. Einmalig mit der abschließenden SQL-Anweisung im SQL-Skript einen
   zufälligen **privaten Gruppencode** erzeugen und nur den Spielern übergeben.
   Der Link besitzt das Format
   `https://bernd8741.github.io/dnd-chronik/#gruppe=<privater-code>`.
   Der Code darf **nicht** in GitHub-Dateien, öffentliche Kapitel oder URLs
   externer Dienste geschrieben werden.
4. Die erste gemeinsame Plus/Minus-Buchung und die Synchronisierung
   über zwei Handys testen. Bei HTTP-Fehlern NICHT automatisch erneut buchen.

**Sicherheit:** Das SQL gewährt dem öffentlichen Anon-Key keinerlei direkte
Tabellenrechte. Die fünf freigegebenen RPC-Funktionen prüfen den geheimen
Gruppencode. Ohne diesen bleiben die Live-Inventardaten verborgen. Da es
keine Anmeldung gibt, sind Bearbeiter nicht einzeln identifizierbar. Der
Gruppencode ist so geheim zu halten wie ein Einladungslink.

### Verantwortlichkeiten

- `inventory.js`: Inventar-Oberfläche, RPC-Aufrufe, Aktualisierung.
- `inventory.css`: responsives Design und feste untere Navigation.
- `inventory-config.js`: öffentliche Supabase-Projektkonfiguration,
  **kein privater Gruppencode**.
- `supabase/inventory_setup.sql`: serverseitige Regeln und Startimport.
- `content.js` und `Kampagnenstatus.md` bleiben unberührt.
  Eine Inventaränderung schreibt nicht automatisch heimliche Kampagnendetails
  oder veröffentlichte Chroniktexte um.
