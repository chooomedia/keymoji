import type { HomeSectionsText } from '../../homeSections';

// Source language. Claims are mapped to code in src/data/homeSections.ts.
const en: HomeSectionsText = {
    providers: {
        heading: 'Where emoji passwords work',
        lead: 'These services accepted emoji passwords in published tests. Where a site blocks emojis, the Keymoji extension switches to a hyphenated ASCII passphrase automatically.',
        listLabel: 'Services that accept emoji passwords'
    },
    walkthrough: {
        heading: 'How the extension works in your password field',
        lead: 'Three steps, all inside your browser.',
        linkLabel: 'Explore the browser extension',
        steps: [
            {
                title: 'Open any password field',
                body: 'A small Keymoji trigger appears inside the field, isolated in a closed Shadow DOM.'
            },
            {
                title: 'Generate with one click',
                body: 'The password is filled in as masked dots. Click to reveal it, it hides again on blur or reset.'
            },
            {
                title: 'Matches the site rules',
                body: 'If a site limits length or blocks emojis, Keymoji switches to a fitting ASCII passphrase.'
            }
        ]
    },
    privacy: {
        heading: 'Your password stays with you',
        lead: 'What happens to your data, in plain words.',
        scopeLabels: { web: 'Web app', ext: 'Extension' },
        cards: [
            {
                title: 'Story mode: a memory becomes your password',
                body: 'Write a sentence you will never forget, Keymoji turns it into an emoji password. It only runs when you switch it on, and your story is sent only to the AI you pick: Swiss Apertus via Keymoji, or your own key. With a free account: 5 stories a day.'
            },
            {
                title: 'Created on your device',
                body: 'Random passwords come from the Web Crypto API in your browser, evenly distributed. No server is involved.'
            },
            {
                title: 'The extension sends nothing',
                body: 'Zero network requests, only storage, clipboardWrite and activeTab permissions on Manifest V3.'
            },
            {
                title: 'No account needed',
                body: 'Create up to 5 passwords a day without signing up. No account means no profile stored with us.'
            }
        ],
        policyLabel: 'Read the privacy policy'
    },
    faq: { heading: 'Frequently asked questions' },
    author: { label: 'Built by', profileLabel: 'About the author' },
    install: {
        heading: 'Keymoji as an app',
        body: 'Install the web app on your phone, tablet or computer: its own icon, its own window, one tap away.',
        button: 'Install app'
    }
};

export default en;
