# Mostviertler Schwammerlverein

Website des Vereins: https://danielseisenbacher.github.io/Mostviertler-Schwammerlverein/

Reines HTML, CSS und JavaScript, kein Build-Schritt. Zum Ansehen `index.html` im Browser öffnen.
Jeder Push auf `main` geht nach ein bis zwei Minuten online.

| Datei | Inhalt |
|---|---|
| `index.html` | Texte und Aufbau |
| `style.css` | Farben, Schriften, Layout |
| `story.js` | Die Geschichte in 3D: Spore, Myzel, Pilz, Verwechslung, Sporenabdruck, Pfanne |
| `teilen.jpg` | Vorschaubild beim Teilen (`ersatz.jpg`: Bild für Browser ohne 3D) |
| `fonts/` | Vereinsschriften Schwammerl und Schwammerl Text |

## Vor dem echten Start

- Termine, Preise, Adresse und E-Mail sind Platzhalter.
- Impressum und Datenschutzerklärung fehlen noch.
- Danach in `index.html` die Zeile mit `noindex` löschen, damit Suchmaschinen die Seite finden.

## Die Geschichte ändern

Jedes Kapitel ist in `index.html` ein `<section data-szene="...">`. Der Text lässt sich dort direkt ändern.
Blickwinkel und Bildausschnitt stehen in `story.js` oben unter `SZ`, die Maße und Farben der drei Pilzarten unter `ART`.

Quellen der Pilzangaben: DGfM (Pilz des Jahres 2027) und die Artikel zu den drei Milchlingen in der deutschen Wikipedia.
