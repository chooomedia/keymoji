import type { HomeSectionsText } from '../../homeSections';

// Sindarin, approximate Neo-Sindarin fan translation (unbestätigt).
// Vocabulary after the Eldamo Neo-Sindarin lexicon
// (https://eldamo.org/content/vocabulary-indexes/vocabulary-words-ns.html),
// which itself is marked beta; technical terms (Shadow DOM, Web Crypto API,
// permission names, ASCII) stay English. Follows the site's existing
// convention "gwedh emoji" for "emoji password" (src/data/languages/sjn.js).
const sjn: HomeSectionsText = {
    providers: {
        heading: 'Mi sedd hain, gwedh emoji',
        lead: 'Sedd hain gwedh emoji ganner (published tests). Ir sad ú-anna emoji, Keymoji Extension ASCII-beth anna.',
        listLabel: 'Sedd i gwedh emoji ganner'
    },
    walkthrough: {
        heading: 'Sut Extension badra mi gwedh-sad',
        lead: 'Neledh pent, ilphen mi browser lín.',
        linkLabel: 'Cen extension',
        steps: [
            {
                title: 'Edro gwedh-sad',
                body: 'Keymoji-tîw nîn mi sad, hollen mi Shadow DOM.'
            },
            {
                title: 'Min dûr, gwedh echannen',
                body: 'I gwedh delu. Tiro, a cenich; ir avánich, delu ad.'
            },
            {
                title: 'Gwedh i sad',
                body: 'Ir sad ú-anna emoji, Keymoji ASCII-beth anna.'
            }
        ]
    },
    privacy: {
        heading: 'Gwedh lín dartha na le',
        lead: 'Man cerir a i hennaid lín, mi pith thiw.',
        scopeLabels: { web: 'Web app', ext: 'Extension' },
        cards: [
            {
                title: 'Narn: rîn lín ui gwedh lín',
                body: 'Teitho pheth ú-ristathach; Keymoji echad gwedh emoji. Badra ir pedich "edro" erin. I narn lín nan AI i newich: Swiss Apertus mi Keymoji egor key lín. Free account: 5 narn erin aur.'
            },
            {
                title: 'Echannen mi ceren lín',
                body: 'Web Crypto API mi browser lín echad gwedh. Ú-server.'
            },
            {
                title: 'Extension ú-anna nad',
                body: 'Ú-network request. Permissions: storage, clipboardWrite, activeTab (Manifest V3).'
            },
            {
                title: 'Ú-account',
                body: 'Echad 5 gwedh erin aur, ú-account. Ú-account, ú-tiriol profile lín.'
            }
        ],
        policyLabel: 'Tiro i polith naid'
    },
    faq: { heading: 'Maeg ganeth' },
    author: { label: 'Echannen gan', profileLabel: 'Christopher Matt' },
    install: {
        heading: 'Keymoji, app',
        body: 'Ceno i web app mi phone, tablet egor computer lín: min dûr.',
        button: 'Ceno app'
    }
};

export default sjn;
