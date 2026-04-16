# Pipeline Fixtures

Realistische Test-Brand-Extractions pro Archetype. Jeder Fixture ist ein handgeschriebenes Beispiel einer typischen Brand in der jeweiligen Branche — **nicht perfekt**, sondern realistisch (damit der Classifier auch mit leichten Inkonsistenzen umgehen muss).

## Zweck

- **Classifier-Reliability verifizieren** ohne echte PDFs oder Domain-Calls
- **Review-Gate UX** durchspielen (Override-Flow, Alternativ-Auswahl)
- **Compatibility-Validator** testen (absichtlich kleine Unstimmigkeiten ausstreuen)

## Akzeptanzkriterium

Jeder Fixture sollte von Stage 2 mit **Confidence ≥ 0.75** auf den `expectedArchetype` in `index.ts` matchen. Wenn nicht:
1. Erst Archetype-Signals in `src/archetypes/<id>.json` schärfen (konkreter, eindeutiger)
2. Wenn das nicht hilft, Classifier-Prompt in `src/pipeline/stage2-classify.ts` iterieren
3. Erst als letzte Option: Fixture-Daten anpassen (weil dann die PoC die Wirklichkeit nicht mehr widerspiegelt)

## Hinzufügen eines neuen Fixtures

1. Neue Datei `<name>-like.ts` mit `export const <name>LikeFixture: RawBrandExtraction = { ... }`
2. In `index.ts` in `FIXTURES`-Array eintragen mit `expectedArchetype`
3. Fertig — die PoC-UI zeigt ihn automatisch im Dropdown

## Aktuelle Fixtures

| ID | Erwarteter Archetype | Testfokus |
|---|---|---|
| `stripe-like` | `saas.enterprise` | Tech-Jargon + Indigo-Palette + Developer-Audience |
| `gucci-like` | `ecommerce.fashion` | Monochrome + Serif + zurückhaltende Tonalität |
| `dentist-like` | `healthcare.trust` | Teal-Palette + Patient-Fokus + Zertifizierungen |
| `agency-like` | `creative.agency` | Display-Typo + Portfolio-Sprache + Haltung |
| `pizzeria-like` | `restaurant.casual` | Erdige Farben + Reservierung + Regionalbezug |
| `lawfirm-like` | `legal.corporate` | Navy + Serif + Sie-Form + keine Preise |
