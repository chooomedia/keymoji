import type { HomeSectionsText } from '../../homeSections';

// Klingon (tlhIngan Hol), approximate fan translation (unbestätigt).
// Vocabulary checked against The Klingon Dictionary terms and the KLI list of
// new words (https://www.kli.org/about-klingon/new-klingon-words/); technical
// terms (Shadow DOM, Web Crypto API, permission names) stay English. Follows
// the site's existing convention "emoji mu'ghom" for "emoji password"
// (src/data/languages/tlh.js).
const tlh: HomeSectionsText = {
    providers: {
        heading: "emoji mu'ghommey Qapbogh Daqmey",
        lead: "Daqmeyvam emoji mu'ghommey lajta' (published tests). emoji botchugh Daq, Keymoji Extension ASCII mu'tlhegh lo'.",
        listLabel: "emoji mu'ghommey lajbogh Daqmey"
    },
    walkthrough: {
        heading: "chay' Qap Extension'e'?",
        lead: "wej mIw. Hoch browserlIjDaq.",
        linkLabel: 'Extension yIlegh',
        steps: [
            {
                title: "mu'ghom Daq yIpoSmoH",
                body: "Keymoji leQ mach Daq 'oH, closed Shadow DOM Daq So'lu'."
            },
            {
                title: "wa'logh yI'uy",
                body: "mu'ghom So'lu'. yI'uy, vaj DaleghlaH. Daq DamejDI', So'lu' 'ej."
            },
            {
                title: 'Daq chut lob',
                body: "Daq botchugh emoji, Keymoji ASCII mu'tlhegh lo'."
            }
        ]
    },
    privacy: {
        heading: "mu'ghomlIj DapoltaH",
        lead: "De'lIj: mu' nap.",
        scopeLabels: { web: 'Web app', ext: 'Extension' },
        cards: [
            {
                title: "lut: qawmeH lut mu'ghomlIj moj",
                body: "mu'tlhegh DaqawtaHbogh yIghItlh, Keymoji emoji mu'ghom chenmoH. DachuHDI' neH Qap. lutlIj AI DawIvbogh neH Daq ngeHlu': Swiss Apertus (Keymoji) pagh key'lIj. free account: jaj Hoch 5 lut."
            },
            {
                title: "De'wI'lIjDaq chenmoHlu'",
                body: "Web Crypto API browserlIjDaq mu'ghommey chenmoH. server tu'lu'be'."
            },
            {
                title: 'pagh ngeH Extension',
                body: 'network request pagh. permissions: storage, clipboardWrite, activeTab (Manifest V3).'
            },
            {
                title: "account poQbe'",
                body: "jaj Hoch 5 mu'ghommey yIchenmoH, account poQbe'. account tu'lu'be'chugh, De'lIj wIpolbe'."
            }
        ],
        policyLabel: "De' polchu'ghach yIlan"
    },
    faq: { heading: "yu'mey law'" },
    author: { label: "chenmoHwI'", profileLabel: "chenmoHwI' De'" },
    install: {
        heading: 'Keymoji: app',
        body: "web app yIjom: phone, tablet pagh De'wI'Daq. wa'logh yI'uy neH.",
        button: 'app yIjom'
    }
};

export default tlh;
