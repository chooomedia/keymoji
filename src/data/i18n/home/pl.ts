import type { HomeSectionsText } from '../../homeSections';

const pl: HomeSectionsText = {
    providers: {
        heading: 'Gdzie działają hasła emoji',
        lead: 'Te serwisy przyjęły hasła emoji w opublikowanych testach. Jeśli strona blokuje emoji, rozszerzenie Keymoji automatycznie przełącza się na hasło-frazę ASCII z myślnikami.',
        listLabel: 'Serwisy akceptujące hasła emoji'
    },
    walkthrough: {
        heading: 'Jak rozszerzenie działa w polu hasła',
        lead: 'Trzy kroki, wszystko w Twojej przeglądarce.',
        linkLabel: 'Poznaj rozszerzenie przeglądarki',
        steps: [
            {
                title: 'Otwórz dowolne pole hasła',
                body: 'W polu pojawia się mały przycisk Keymoji, odizolowany w zamkniętym Shadow DOM.'
            },
            {
                title: 'Wygeneruj jednym kliknięciem',
                body: 'Hasło jest wpisywane jako kropki. Kliknięcie je pokazuje, a po opuszczeniu pola lub resecie znów się ukrywa.'
            },
            {
                title: 'Zgodne z zasadami strony',
                body: 'Jeśli strona ogranicza długość lub blokuje emoji, Keymoji przełącza się na pasujące hasło-frazę ASCII.'
            }
        ]
    },
    privacy: {
        heading: 'Twoje hasło zostaje u Ciebie',
        lead: 'Co dzieje się z Twoimi danymi, prostymi słowami.',
        scopeLabels: { web: 'Aplikacja web', ext: 'Rozszerzenie' },
        cards: [
            {
                title: 'Tryb opowieści: wspomnienie staje się Twoim hasłem',
                body: 'Napisz zdanie, którego nigdy nie zapomnisz, a Keymoji zamieni je w hasło emoji. Działa tylko po włączeniu, a Twoja historia trafia wyłącznie do wybranej przez Ciebie AI: Swiss Apertus przez Keymoji lub Twój własny klucz. Z darmowym kontem: 5 historii dziennie.'
            },
            {
                title: 'Tworzone na Twoim urządzeniu',
                body: 'Losowe hasła pochodzą z Web Crypto API w Twojej przeglądarce, równomiernie rozłożone. Żaden serwer nie bierze w tym udziału.'
            },
            {
                title: 'Rozszerzenie niczego nie wysyła',
                body: 'Zero żądań sieciowych, tylko uprawnienia storage, clipboardWrite i activeTab w Manifest V3.'
            },
            {
                title: 'Bez konta',
                body: 'Twórz do 5 haseł dziennie bez rejestracji. Bez konta nie przechowujemy Twojego profilu.'
            }
        ],
        policyLabel: 'Przeczytaj politykę prywatności'
    },
    faq: { heading: 'Częste pytania' },
    author: { label: 'Stworzone przez', profileLabel: 'O autorze' },
    install: {
        heading: 'Keymoji jako aplikacja',
        body: 'Zainstaluj aplikację web na telefonie, tablecie lub komputerze: własna ikona, własne okno, jedno dotknięcie.',
        button: 'Zainstaluj aplikację'
    }
};

export default pl;
