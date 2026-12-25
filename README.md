# Kerstquiz

Live kerstquiz-webapp: spelers doen mee op hun gsm onder hun eigen naam, de moderator ziet en bestuurt alles.

- Spelers: `/` (naam kiezen, vragen beantwoorden, buzzer)
- Moderator: `/admin` (wachtwoord)
- Tv/beamer: `/tv` (lobby, timer, buzzer, scorebord)

## Starten

```bash
npm install
ADMIN_PASSWORD=iets-geheims npm start     # http://localhost:3000
```

Zonder `ADMIN_PASSWORD` wordt een tijdelijk wachtwoord in de console getoond.
Op één wifi spelen: spelers openen `http://<ip-van-je-laptop>:3000`.

## Vragen

Elk jaar heeft een eigen bestand: `quizzes/<jaar>.json` (3 rondes). Het huidige jaar is actief (bestaat dat niet, dan het laatste jaar daarvoor), dus latere jaren kunnen al klaarstaan. Of zet `QUIZ_YEAR=2026`.
Pas aan en klik in `/admin` op "Vragen herladen". `quizzes/2025.json` is een archief (`"archief": true`): daar wordt geen stand van bewaard.
Per jaar heeft de spelstatus een eigen bestand (`data/state-<jaar>.json`) en wordt de stand bewaard in `data/standings-<jaar>.json`.
De algemene ranking over alle jaren staat op `/ranking` (opgebouwd uit die standen, spelers worden op naam samengevoegd).
Vraagtypes: `choice`, `text`, `number`. Rondemodi: `stepped` (vraag per vraag, jij start elke vraag, `seconds` = timer per vraag; meerkeuze is definitief bij de eerste keuze, tekst/getal na "Vergrendel antwoord"; de vraag sluit vroeg zodra alle verbonden spelers klaar zijn, anders bij het aflopen van de timer),
`buzzer` (live) en `paced` (alle vragen tegelijk op eigen tempo binnen `minutes`).
Tijd per vraag (stepped-ronde): geef een vraag `"seconds": 90` om de timer van de ronde voor die vraag te overschrijven.
Deelpunten: geef een vraag `"parts": [{"answers": [...], "points": 1}, ...]` (type `text`); elk deel scoort apart als zijn antwoord ergens in de getypte tekst staat (bv. datum + jaar). `points` is dan de som.
Afbeeldingen: zet ze in `public/media/` en verwijs met `"image": "/media/foto.jpg"`.
Geef vragen een vaste `id` als je ze nog herordent nadat het spel gestart is.

## Buzzer

Bij "Open buzzer" plant de server het openingstijdstip 1,5 s later (`BUZZ_LEAD_MS` om dat te wijzigen). Alle gsm's tonen "KLAAR…" en gaan op exact dat moment samen open; drukken vóór die tijd telt niet.

## Hosten

Draait overal waar Node 18+ draait (bv. Render/Fly/Railway). Start command: `npm start`,
env: `ADMIN_PASSWORD`. Spelstatus wordt bewaard in `data/state-<jaar>.json` (zet `DATA_DIR` op een
persistente schijf (ook de standen per jaar staan daar, dus zonder blijft de ranking niet bewaard) als je zeker wil zijn dat die een herstart overleeft).

## Test

`npm test` start de server en simuleert moderator + spelers (antwoorden, scoring, buzzer, reconnect).

## Jaar kiezen

De moderator kiest het jaar rechtsboven in `/admin`. Vragen, spelers, antwoorden en stand van dat jaar worden geladen; tv en gsm's volgen vanzelf. Na een herstart is het huidige jaar (of `QUIZ_YEAR`) weer actief.

## Automatisch verloop

Staat standaard aan ("Automatisch: aan" in `/admin`). Een ronde start na 5 s met vraag 1, het antwoord verschijnt 3 s na het sluiten, na de laatste vraag volgt na 8 s de stand, en de buzzer opent samen met de vraag. `"manualBuzz": true` bij een vraag: de moderator opent de buzzer zelf (uitbeelden). De grote knop of de spatiebalk doet altijd de volgende stap; "Wacht" houdt een aftelling tegen.

## Buzzerronde met opties

Bij een meerkeuzevraag kiest wie eerst buzzte zijn antwoord op zijn gsm en keurt de app zelf. Fout: speler uitgesloten, optie weggestreept, buzzer opnieuw open. Bij open vragen keurt de moderator.

## Winnaar

Knop "Toon winnaar" in `/admin`: vuurwerk en de naam op de tv, een eigen winnaarsscherm op de gsm van de winnaar en de eindplaats bij de anderen. Verdwijnt vanzelf als de quiz verdergaat.

## Testmodus

Knop "Testmodus" in `/admin`: een lege wegwerpquiz met de echte vragen. De data komt in `data/test/`, telt niet mee in de ranking en gaat niet naar Firebase. Bij het stoppen (of herstarten) komt de echte quiz terug.

## Namen over de jaren

Bij het aanmelden kan een deelnemer zijn naam van een vorig jaar kiezen en aanpassen. Elke deelnemer heeft een vaste sleutel in de stand, dus de punten blijven in de ranking bij elkaar, ook met een nieuwe naam.

## Firebase (optioneel)

Staat `firebase-key.json` (serviceaccount-sleutel) in de projectmap, dan bewaart de server alles ook in Firestore: `kerstquiz/<jaar>` (eindstand) en `kerstquiz/<jaar>/backup/state` (volledige toestand). Bij het starten haalt hij terug wat lokaal ontbreekt; lokale bestanden worden nooit overschreven. Een lege of gewiste quiz gaat niet over een bestaande stand heen. Zonder sleutel of zonder internet werkt alles gewoon lokaal. De sleutel staat in `.gitignore`: zet hem nooit op GitHub.
