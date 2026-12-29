import type { HomeSectionsText } from '../../homeSections';

const af: HomeSectionsText = {
    providers: {
        heading: 'Hier werk emoji-wagwoorde',
        lead: "Hierdie dienste het emoji-wagwoorde in gepubliseerde toetse aanvaar. As 'n webwerf emoji's blokkeer, skakel die Keymoji-uitbreiding outomaties oor na 'n ASCII-wagfrase met koppeltekens.",
        listLabel: 'Dienste wat emoji-wagwoorde aanvaar'
    },
    walkthrough: {
        heading: 'Hoe die uitbreiding in jou wagwoordveld werk',
        lead: 'Drie stappe, alles in jou blaaier.',
        linkLabel: 'Verken die blaaieruitbreiding',
        steps: [
            {
                title: 'Maak enige wagwoordveld oop',
                body: "'n Klein Keymoji-knoppie verskyn in die veld, afgeskerm in 'n geslote Shadow DOM."
            },
            {
                title: 'Genereer met een klik',
                body: "Die wagwoord word as kolletjies ingevul. 'n Klik wys dit, en dit word weer versteek wanneer jy die veld verlaat of terugstel."
            },
            {
                title: 'Volg die reëls van die webwerf',
                body: "As 'n webwerf die lengte beperk of emoji's blokkeer, skakel Keymoji oor na 'n gepaste ASCII-wagfrase."
            }
        ]
    },
    privacy: {
        heading: 'Jou wagwoord bly by jou',
        lead: 'Wat met jou data gebeur, in duidelike woorde.',
        scopeLabels: { web: 'Webtoep', ext: 'Uitbreiding' },
        cards: [
            {
                title: "Storiemodus: 'n herinnering word jou wagwoord",
                body: "Skryf 'n sin wat jy nooit sal vergeet nie, Keymoji maak 'n emoji-wagwoord daarvan. Dit werk net as jy dit aanskakel, en jou storie gaan net na die KI van jou keuse: Swiss Apertus via Keymoji of jou eie sleutel. Met 'n gratis rekening: 5 stories per dag."
            },
            {
                title: 'Op jou toestel geskep',
                body: 'Ewekansige wagwoorde kom van die Web Crypto API in jou blaaier, eweredig versprei. Geen bediener is betrokke nie.'
            },
            {
                title: 'Die uitbreiding stuur niks',
                body: 'Geen netwerkversoeke nie, slegs die toestemmings storage, clipboardWrite en activeTab op Manifest V3.'
            },
            {
                title: 'Geen rekening nodig nie',
                body: "Skep tot 5 wagwoorde per dag sonder om aan te meld. Sonder 'n rekening stoor ons geen profiel van jou nie."
            }
        ],
        policyLabel: 'Lees die privaatheidsbeleid'
    },
    faq: { heading: 'Algemene vrae' },
    author: { label: 'Gebou deur', profileLabel: 'Oor die skrywer' },
    install: {
        heading: "Keymoji as 'n toep",
        body: "Installeer die webtoep op jou foon, tablet of rekenaar: eie ikoon, eie venster, net een tik weg.",
        button: 'Installeer toep'
    }
};

export default af;
