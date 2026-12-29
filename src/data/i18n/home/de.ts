import type { HomeSectionsText } from '../../homeSections';

const de: HomeSectionsText = {
    providers: {
        heading: 'Hier funktionieren Emoji-Passwörter',
        lead: 'Diese Dienste haben Emoji-Passwörter in veröffentlichten Tests akzeptiert. Blockiert eine Website Emojis, wechselt die Keymoji-Extension automatisch zu einer ASCII-Passphrase mit Bindestrichen.',
        listLabel: 'Dienste, die Emoji-Passwörter akzeptieren'
    },
    walkthrough: {
        heading: 'So arbeitet die Extension im Passwortfeld',
        lead: 'Drei Schritte, alles in deinem Browser.',
        linkLabel: 'Browser-Extension ansehen',
        steps: [
            {
                title: 'Passwortfeld öffnen',
                body: 'Im Feld erscheint ein kleiner Keymoji-Auslöser, abgeschirmt in einem geschlossenen Shadow DOM.'
            },
            {
                title: 'Mit einem Klick erzeugen',
                body: 'Das Passwort wird als Punkte eingetragen. Ein Klick zeigt es an, beim Verlassen des Felds wird es wieder verborgen.'
            },
            {
                title: 'Passt zu den Regeln der Website',
                body: 'Begrenzt eine Seite die Länge oder blockiert Emojis, wechselt Keymoji zu einer passenden ASCII-Passphrase.'
            }
        ]
    },
    privacy: {
        heading: 'Dein Passwort bleibt bei dir',
        lead: 'Was mit deinen Daten passiert, in klaren Worten.',
        scopeLabels: { web: 'Web-App', ext: 'Extension' },
        cards: [
            {
                title: 'Story-Modus: aus einer Erinnerung wird dein Passwort',
                body: 'Schreib einen Satz, den du nie vergisst, Keymoji macht daraus ein Emoji-Passwort. Er läuft nur, wenn du ihn einschaltest, und deine Story geht nur an die KI deiner Wahl: Swiss Apertus über Keymoji oder dein eigener Key. Mit kostenlosem Konto: 5 Storys pro Tag.'
            },
            {
                title: 'Auf deinem Gerät erzeugt',
                body: 'Zufällige Passwörter entstehen mit der Web Crypto API in deinem Browser, gleichmäßig verteilt. Kein Server ist beteiligt.'
            },
            {
                title: 'Die Extension sendet nichts',
                body: 'Null Netzwerkanfragen, nur die Berechtigungen storage, clipboardWrite und activeTab auf Manifest V3.'
            },
            {
                title: 'Kein Konto nötig',
                body: 'Erstelle bis zu 5 Passwörter pro Tag ohne Anmeldung. Ohne Konto speichern wir kein Profil von dir.'
            }
        ],
        policyLabel: 'Datenschutzerklärung lesen'
    },
    faq: { heading: 'Häufige Fragen' },
    author: { label: 'Entwickelt von', profileLabel: 'Über den Autor' },
    install: {
        heading: 'Keymoji als App',
        body: 'Installiere die Web-App auf Handy, Tablet oder Computer: eigenes Icon, eigenes Fenster, einen Tipp entfernt.',
        button: 'App installieren'
    }
};

export default de;
