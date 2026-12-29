import type { HomeSectionsText } from '../../homeSections';

const it: HomeSectionsText = {
    providers: {
        heading: 'Dove funzionano le password emoji',
        lead: "Questi servizi hanno accettato password emoji in test pubblicati. Se un sito blocca le emoji, l'estensione Keymoji passa automaticamente a una passphrase ASCII con trattini.",
        listLabel: 'Servizi che accettano password emoji'
    },
    walkthrough: {
        heading: "Come funziona l'estensione nel campo password",
        lead: 'Tre passaggi, tutto nel tuo browser.',
        linkLabel: "Scopri l'estensione per il browser",
        steps: [
            {
                title: 'Apri un campo password qualsiasi',
                body: 'Nel campo compare un piccolo pulsante Keymoji, isolato in uno Shadow DOM chiuso.'
            },
            {
                title: 'Genera con un clic',
                body: "La password viene inserita nascosta da punti. Un clic la mostra, si nasconde di nuovo quando esci dal campo o la reimposti."
            },
            {
                title: 'Rispetta le regole del sito',
                body: 'Se un sito limita la lunghezza o blocca le emoji, Keymoji passa a una passphrase ASCII adatta.'
            }
        ]
    },
    privacy: {
        heading: 'La tua password resta con te',
        lead: 'Cosa succede ai tuoi dati, in parole semplici.',
        scopeLabels: { web: 'App web', ext: 'Estensione' },
        cards: [
            {
                title: 'Modalità storia: un ricordo diventa la tua password',
                body: "Scrivi una frase che non dimenticherai mai, Keymoji la trasforma in una password emoji. Funziona solo se la attivi, e la tua storia viene inviata solo all'IA che scegli: Swiss Apertus tramite Keymoji o la tua chiave. Con un account gratuito: 5 storie al giorno."
            },
            {
                title: 'Creata sul tuo dispositivo',
                body: "Le password casuali provengono dall'API Web Crypto del tuo browser, distribuite in modo uniforme. Nessun server è coinvolto."
            },
            {
                title: "L'estensione non invia nulla",
                body: 'Zero richieste di rete, solo i permessi storage, clipboardWrite e activeTab su Manifest V3.'
            },
            {
                title: 'Nessun account necessario',
                body: 'Crea fino a 5 password al giorno senza registrarti. Senza account non conserviamo alcun tuo profilo.'
            }
        ],
        policyLabel: "Leggi l'informativa sulla privacy"
    },
    faq: { heading: 'Domande frequenti' },
    author: { label: 'Creato da', profileLabel: "Informazioni sull'autore" },
    install: {
        heading: 'Keymoji come app',
        body: "Installa l'app web su smartphone, tablet o computer: icona propria, finestra propria, a un tocco di distanza.",
        button: 'Installa app'
    }
};

export default it;
