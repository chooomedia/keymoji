import type { HomeSectionsText } from '../../homeSections';

const nl: HomeSectionsText = {
    providers: {
        heading: 'Hier werken emoji-wachtwoorden',
        lead: 'Deze diensten accepteerden emoji-wachtwoorden in gepubliceerde tests. Blokkeert een site emoji, dan schakelt de Keymoji-extensie automatisch over op een ASCII-wachtwoordzin met koppeltekens.',
        listLabel: 'Diensten die emoji-wachtwoorden accepteren'
    },
    walkthrough: {
        heading: 'Zo werkt de extensie in je wachtwoordveld',
        lead: 'Drie stappen, alles in je browser.',
        linkLabel: 'Bekijk de browserextensie',
        steps: [
            {
                title: 'Open een wachtwoordveld',
                body: 'In het veld verschijnt een kleine Keymoji-knop, afgeschermd in een gesloten Shadow DOM.'
            },
            {
                title: 'Genereer met één klik',
                body: 'Het wachtwoord wordt als puntjes ingevuld. Eén klik toont het, bij het verlaten van het veld of een reset wordt het weer verborgen.'
            },
            {
                title: 'Volgt de regels van de site',
                body: 'Beperkt een site de lengte of blokkeert ze emoji, dan schakelt Keymoji over op een passende ASCII-wachtwoordzin.'
            }
        ]
    },
    privacy: {
        heading: 'Je wachtwoord blijft bij jou',
        lead: 'Wat er met je gegevens gebeurt, in duidelijke woorden.',
        scopeLabels: { web: 'Webapp', ext: 'Extensie' },
        cards: [
            {
                title: 'Verhaalmodus: een herinnering wordt je wachtwoord',
                body: 'Schrijf een zin die je nooit vergeet, Keymoji maakt er een emoji-wachtwoord van. Hij werkt alleen als je hem inschakelt, en je verhaal gaat alleen naar de AI die jij kiest: Swiss Apertus via Keymoji of je eigen sleutel. Met een gratis account: 5 verhalen per dag.'
            },
            {
                title: 'Gemaakt op je apparaat',
                body: 'Willekeurige wachtwoorden komen uit de Web Crypto API in je browser, gelijkmatig verdeeld. Er is geen server bij betrokken.'
            },
            {
                title: 'De extensie verstuurt niets',
                body: 'Nul netwerkverzoeken, alleen de rechten storage, clipboardWrite en activeTab op Manifest V3.'
            },
            {
                title: 'Geen account nodig',
                body: 'Maak tot 5 wachtwoorden per dag zonder aanmelding. Zonder account bewaren we geen profiel van je.'
            }
        ],
        policyLabel: 'Lees het privacybeleid'
    },
    faq: { heading: 'Veelgestelde vragen' },
    author: { label: 'Gemaakt door', profileLabel: 'Over de auteur' },
    install: {
        heading: 'Keymoji als app',
        body: 'Installeer de webapp op je telefoon, tablet of computer: een eigen icoon, een eigen venster, één tik verwijderd.',
        button: 'App installeren'
    }
};

export default nl;
