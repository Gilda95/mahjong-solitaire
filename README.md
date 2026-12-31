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

- **Classica:** 75 livelli in tre blocchi (Principiante, Intermedio, Difficile).
  Ogni livello sblocca il successivo del blocco; un blocco si apre dopo aver
  completato 10 livelli del precedente.
- **A tempo:** gli stessi livelli, con risultati separati. Un livello si
  sblocca completando il precedente a tempo oppure lo stesso in classica. Le
  stelle dipendono dal tempo: 3 entro il 60% di quello concesso, 2 entro l'80%.
  Gli aiuti costano: annulla 5 s, suggerimento 10 s, rimescola 20 s.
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

Prima di ogni pubblicazione eseguire `npm run offline`, che aggiorna in `sw.js`
l'elenco dei file per l'uso senza connessione: senza questo passaggio i telefoni
continuerebbero a mostrare la versione precedente. `npm test` segnala se manca.

A ogni pubblicazione aumentare la versione in `js/version.js` e `package.json`:
compare in alto a destra nel menu. Il formato è `0.FASE.MODIFICA`: 0.3.1 è la
prima modifica minore dopo la fase 3, 0.4.0 il completamento della fase 4.

## Installazione sul telefono

- **iPhone:** aprire l'indirizzo in Safari, *Condividi > Aggiungi alla
  schermata Home*. Conviene farlo prima di iniziare: i progressi dell'app
  installata sono separati da quelli di Safari. Per trasferirli: *Impostazioni >
  Esporta progressi* e *Importa progressi*.
- **Android:** aprire l'indirizzo in Chrome, menu *⋮ > Aggiungi a schermata
  Home* (o *Installa app*).

*Impostazioni > Azzera progressi* riporta il gioco all'inizio, conservando le
impostazioni.

## Uso senza connessione e aggiornamenti

Dopo la prima apertura il gioco è salvato sul telefono e funziona anche senza
rete. Una nuova versione si scarica in sottofondo: nel menu compare *Nuova
versione: aggiorna*, altrimenti si applica da sola all'apertura successiva. I
progressi non vengono toccati. Su `localhost` la copia è disattivata, così
durante lo sviluppo si vedono sempre i file attuali; per provarla usare
`127.0.0.1`.

## Struttura

| Percorso | Contenuto |
|---|---|
| `js/core/` | Regole, generatore, risolutore, stelle: nessuna grafica |
| `js/data/` | Forme (`layouts.js`), livelli (`levels.js`), sfida giornaliera (`daily.js`), obiettivi (`achievements.js`) |
| `js/ui/` | Schermate, tabellone, animazioni |
| `js/services/` | Salvataggio, progressione, temi, suoni, installazione |
| `js/i18n/` | Testi |
| `sw.js` | Copia per l'uso senza connessione, aggiornata da `npm run offline` |
| `themes/ui/` | Temi dell'interfaccia (colori) |
| `themes/tiles/` | Collezioni di tessere, una cartella ciascuna |
| `tests/` | Test automatici del motore |

## Aggiungere contenuti

**Livelli:** si generano automaticamente, quanti se ne vogliono. Per
esempio, 10 difficili (`beginner`, `intermediate` o `hard`):

```bash
npm run tune -- --add 10 --tier hard --write
```

Il comando crea i tabelloni, ne misura la difficoltà e li aggiunge in fondo al
blocco in `js/data/levels.js`; poi `npm test` ne verifica validità e risolvibilità. I
livelli e le forme esistenti non vanno modificati: cambierebbero anche i
risultati salvati e le sfide giornaliere già giocate.

**Tema dell'interfaccia:** copiare `themes/ui/petrolio.json`, cambiare `id`,
nome e colori, aggiungere l'id a `ui` in `themes/index.json`. Conviene uno
sfondo scuro: sull'iPhone ora e batteria sono bianche.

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
dello stesso simbolo, non della stessa famiglia. Con `"preview": ["id", …]` si
scelgono i simboli dell'anteprima (i primi tre compaiono nel menu); dopo ogni
aggiunta eseguire `npm run offline`. Servono almeno 4 simboli; con
42 o più non ci sono ripetizioni.

**Sfondo:** aggiungere in `themes/backgrounds/` un motivo ripetibile (SVG chiaro e
quasi trasparente, così va bene con tutti i colori) e il suo `<id>.json`, poi l'id a
`backgrounds` in `themes/index.json`.

**Tessere illustrate:** i set cani, gatti, Cina e Giappone si generano con
`python3 tools/build_illustrated.py`; i disegni sono in `tools/illustrated/`.

**Obiettivi e premi:** una voce in `js/data/achievements.js` e i testi in
`js/i18n/it.js`. Il premio è un avatar, un colore, uno sfondo o una collezione già
presenti in `themes/`: restano chiusi finché non si riscatta il premio nella pagina Obiettivi. I
contenuti elencati in `upcoming` hanno il lucchetto dorato: aspettano un obiettivo
di una versione futura.

**Avatar del profilo:** aggiungere l'immagine quadrata in `themes/avatars/` e una
voce in `avatars.json`. Gli `id` di avatar e simboli non vanno cambiati:
identificano l'immagine scelta nei profili salvati.

## Crediti

I caratteri cinesi sono tracciati ricavati da Noto Serif TC (SIL Open Font
License 1.1). I numeri della collezione "Numeri e figure" sono
tracciati ricavati da Inter (SIL Open Font License 1.1). Le altre illustrazioni e
i suoni sono originali.
