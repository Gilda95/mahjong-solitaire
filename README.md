# Mahjong Solitaire

Mahjong Solitaire gratuito per smartphone, tablet e computer, in HTML, CSS e
JavaScript senza dipendenze né compilazione.

## Regole

- Una tessera è libera se non è coperta e ha il lato sinistro o destro libero.
- Toccandola passa in uno dei quattro slot. Due tessere uguali spariscono.
- Si abbinano solo tessere identiche, compresi fiori e stagioni.
- Si vince svuotando tabellone e slot; si perde riempiendo i quattro slot.
- Stelle: 3 senza rimescolare e con al massimo 3 aiuti (annullamenti +
  suggerimenti); 2 con al massimo 1 rimescolamento e 8 aiuti; altrimenti 1.

## Modalità

- **Classica:** 20 livelli in ordine di difficoltà; ognuno sblocca il successivo.
- **A tempo:** gli stessi livelli, disponibili dopo averli completati in
  classica. Gli aiuti costano: annulla 5 s, suggerimento 10 s, rimescola 20 s.
- **Sfida giornaliera:** un tabellone al giorno, uguale per tutti, più difficile
  verso la domenica. Si recuperano gli ultimi 30 giorni, ma solo le sfide
  completate nel giorno stesso contano per i giorni consecutivi.

Durate e penalità sono in `js/core/timing.js`, soglie delle stelle in
`js/core/scoring.js`, regole della sfida giornaliera in `js/data/daily.js`.

## Provarlo sul computer

Serve un piccolo server locale (aprire `index.html` con doppio clic non basta):

```bash
npm start
```

Poi aprire http://localhost:8080. I test richiedono Node.js 20 o successivo:

```bash
npm test
```

## Pubblicazione su GitHub Pages

1. Su GitHub creare un repository **pubblico** chiamato `mahjong-solitaire`.
2. Caricare tutti i file mantenendo le cartelle: *Add file > Upload files*,
   trascinando il contenuto del progetto, poi *Commit changes*. Il file
   nascosto `.nojekyll` è consigliato ma non indispensabile.
3. Aprire *Settings > Pages*. In *Source* scegliere *Deploy from a branch*,
   ramo `main`, cartella `/ (root)`, poi *Save*.
4. Dopo uno o due minuti il gioco è su
   `https://NOME-UTENTE.github.io/mahjong-solitaire/`.

A ogni pubblicazione aumentare la versione in `js/version.js` e `package.json`:
compare in basso a sinistra nel menu.

## Installazione sul telefono

- **iPhone:** aprire l'indirizzo in Safari, *Condividi > Aggiungi alla
  schermata Home*. Conviene farlo prima di iniziare: i progressi dell'app
  installata sono separati da quelli di Safari. Per trasferirli: *Impostazioni >
  Esporta progressi* e *Importa progressi*.
- **Android:** aprire l'indirizzo in Chrome, menu *⋮ > Aggiungi a schermata
  Home* (o *Installa app*).

## Struttura

| Percorso | Contenuto |
|---|---|
| `js/core/` | Regole, generatore, risolutore, stelle: nessuna grafica |
| `js/data/` | Forme (`layouts.js`), livelli (`levels.js`), sfida giornaliera (`daily.js`) |
| `js/ui/` | Schermate, tabellone, animazioni |
| `js/services/` | Salvataggio, progressione e caricamento dei temi |
| `js/i18n/` | Testi |
| `themes/ui/` | Temi dell'interfaccia (colori) |
| `themes/tiles/` | Collezioni di tessere, una cartella ciascuna |
| `tests/` | Test automatici del motore |

## Aggiungere contenuti

**Livello:** una forma in `js/data/layouts.js` e una voce in fondo a
`js/data/levels.js`, poi:

```bash
npm run tune -- --write
```

misura la difficoltà e sceglie una distribuzione vicina a quella voluta; infine
`npm test` ne verifica validità e risolvibilità. Le forme esistenti non vanno
modificate: cambierebbero anche le sfide giornaliere già giocate.

**Tema dell'interfaccia:** copiare `themes/ui/petrolio.json`, cambiare `id`,
nome e colori, aggiungere l'id a `ui` in `themes/index.json`.

**Collezione di tessere:** creare `themes/tiles/<id>/` con le immagini (SVG,
PNG o WebP, proporzioni 4:5, circa 240x300 px) e un `collection.json`:

```json
{
  "id": "cani",
  "name": "Cani",
  "symbols": [
    { "id": "labrador-1", "family": "labrador",
      "image": "labrador-1.webp", "label": "Labrador che corre" },
    { "id": "labrador-2", "family": "labrador",
      "image": "labrador-2.webp", "label": "Labrador seduto" }
  ]
}
```

Poi aggiungere l'id a `tiles` in `themes/index.json`. Si abbinano le tessere
dello stesso simbolo, non della stessa famiglia. Servono almeno 4 simboli; con
42 o più non ci sono ripetizioni.

## Crediti

I caratteri cinesi sono tracciati ricavati da Noto Serif TC (SIL Open Font
License 1.1). Le altre illustrazioni sono originali.
