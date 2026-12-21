# Guida: pubblicare il sito Tridifactory su GitHub Pages

Questa guida spiega come mettere online il sito statico usando GitHub Pages, un servizio gratuito di GitHub che pubblica le pagine di un repository.

## Cosa serve

- Un account GitHub (github.com), gratuito.
- I file del sito: `index.html`, `css/style.css`, `js/main.js`, `README.md`.
- Accesso al pannello DNS del dominio `tridifactory.it`, per il collegamento al dominio personalizzato (passo 5, facoltativo).

## Passo 1: creare il repository

1. Accedi a github.com e clicca su **New** (oppure "+" → **New repository**).
2. Nome: `tridifactory` (o un altro nome a tua scelta).
3. Visibilità: **Public**. GitHub Pages sui repository gratuiti richiede un repository pubblico.
4. Non selezionare "Add a README" o altri file: il repository deve essere vuoto.
5. Clicca su **Create repository**.

## Passo 2: caricare i file

Metodo semplice, dal browser:

1. Nel repository appena creato clicca su **uploading an existing file**.
2. Trascina dentro la pagina tutta la cartella del sito, mantenendo la struttura:
   - `index.html` nella radice
   - `css/style.css`
   - `js/main.js`
   - `README.md`
3. Scrivi un messaggio, per esempio "Primo caricamento del sito", poi clicca su **Commit changes**.

Nota: il trascinamento delle cartelle funziona nei browser moderni. Se la struttura non viene mantenuta, usa il metodo con Git del passo successivo.

Metodo con Git (consigliato se lavorerai spesso sui file):

```bash
cd tridifactory-static
git init
git add .
git commit -m "Primo caricamento del sito"
git branch -M main
git remote add origin https://github.com/TUO-UTENTE/tridifactory.git
git push -u origin main
```

Sostituisci `TUO-UTENTE` con il tuo nome utente GitHub.

## Passo 3: attivare GitHub Pages

1. Nel repository vai su **Settings** (Impostazioni).
2. Nel menu a sinistra clicca su **Pages**.
3. In **Build and deployment**, in *Source*, seleziona **Deploy from a branch**.
4. In *Branch* scegli **main** e la cartella **/ (root)**, poi clicca su **Save**.
5. Dopo uno o due minuti comparirà l'indirizzo del sito, nella forma `https://TUO-UTENTE.github.io/tridifactory/`.

Il sito è online a quell'indirizzo. Controllalo aprendo il link da un browser.

## Passo 4: aggiornare il sito

Ogni modifica si pubblica con un nuovo caricamento:

- dal browser: apri il file nel repository, clicca sull'icona della matita (**Edit**), modifica, poi **Commit changes**;
- con Git: modifica i file in locale, poi esegui `git add .`, `git commit -m "descrizione"` e `git push`.

Le modifiche compaiono sul sito dopo circa un minuto.

## Passo 5 (facoltativo): collegare il dominio tridifactory.it

Questo passaggio sostituisce l'indirizzo `github.io` con `www.tridifactory.it`.

1. Nel repository, in **Settings → Pages → Custom domain**, scrivi `www.tridifactory.it` e salva. GitHub crea il file `CNAME` nel repository.
2. Nel pannello DNS del dominio crea un record **CNAME** con:
   - nome: `www`
   - valore: `TUO-UTENTE.github.io`
3. Per il dominio senza `www`, crea quattro record **A** con nome `@` e valori `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
4. Torna in **Settings → Pages** e attiva **Enforce HTTPS** quando diventa disponibile (può richiedere qualche ora).

Il collegamento DNS dipende dal fornitore del dominio: se non sei sicuro dei passaggi, chiedi a chi gestisce il dominio.

## Cosa cambia con GitHub Pages

- Il sito è pubblico: chiunque può vedere il codice e i file del repository.
- Non esiste un login amministratore: per aggiungere o rimuovere video e immagini serve ancora la soluzione con backend o servizio esterno di cui abbiamo parlato.
- I form di contatto non inviano messaggi da soli: serve un servizio come Formspree, come indicato nel README.

## Controlli prima della pubblicazione

- Apri il sito da desktop e da telefono.
- Verifica che i link del menu portino alle sezioni giuste.
- Prova la pagina Video e i filtri.
- Prova il form, inviando un messaggio di test.

## Problemi comuni

- **Pagina 404:** controlla che `index.html` sia nella radice del branch `main` e che Pages sia attivo.
- **Stili non applicati:** controlla che la cartella `css` sia caricata con questo nome preciso, con le minuscole.
- **Video non visibili:** controlla che l'ID YouTube sia corretto e che il video non sia privato.
