# Tridifactory – sito statico

Versione statica (HTML, CSS, JavaScript puro) pronta da pubblicare. Nessuna dipendenza esterna e nessun framework.

## Struttura

```
index.html        pagina unica con tutte le sezioni
css/style.css     stile, responsive, supporto reduced-motion
js/main.js        menu mobile, filtri portfolio, validazione form
```

## Pubblicazione

Carica l'intera cartella sul tuo hosting (FTP, cPanel, Netlify, GitHub Pages, ecc.). Il sito funziona così com'è, aprendo `index.html`.

## Da completare prima del lancio

1. **Modulo di contatto.** Ora apre il client di posta con i dati compilati. Per invii diretti, collega un servizio come Formspree o Netlify Forms cambiando l'attributo `action` del form e la logica in `js/main.js`.
2. **Immagini.** Il sito originale non ha immagini nel codice sorgente; aggiungi foto e render dei lavori in `index.html`, con `alt` descrittivo e `loading="lazy"`.
3. **Logo.** Il marchio è testuale. Sostituisci `.logo` con l'immagine del logo se ne hai una.
4. **Dominio e SEO.** Verifica che `og:url` e `canonical` puntino al dominio definitivo. Aggiungi `sitemap.xml` e `robots.txt` se servono.
5. **Testi.** Ho usato i contenuti del sito attuale con alcune correzioni ortografiche. Verifica i nomi dei clienti e delle collaborazioni prima della pubblicazione.
6. **Link di test.** Il progetto "Holospace 3D" presente nel sito attuale contiene un link di prova con nome ed email; non è stato riportato in questa versione.
