import type { HomeSectionsText } from '../../homeSections';

const fr: HomeSectionsText = {
    providers: {
        heading: 'Là où les mots de passe emoji fonctionnent',
        lead: "Ces services ont accepté des mots de passe emoji lors de tests publiés. Si un site bloque les emojis, l'extension Keymoji passe automatiquement à une phrase de passe ASCII avec des tirets.",
        listLabel: 'Services qui acceptent les mots de passe emoji'
    },
    walkthrough: {
        heading: "Comment l'extension fonctionne dans votre champ de mot de passe",
        lead: 'Trois étapes, toutes dans votre navigateur.',
        linkLabel: "Découvrir l'extension de navigateur",
        steps: [
            {
                title: "Ouvrez n'importe quel champ de mot de passe",
                body: 'Un petit déclencheur Keymoji apparaît dans le champ, isolé dans un Shadow DOM fermé.'
            },
            {
                title: 'Générez en un clic',
                body: "Le mot de passe s'affiche masqué par des points. Un clic le révèle, il se masque à nouveau quand vous quittez le champ ou le réinitialisez."
            },
            {
                title: 'Conforme aux règles du site',
                body: 'Si un site limite la longueur ou bloque les emojis, Keymoji passe à une phrase de passe ASCII adaptée.'
            }
        ]
    },
    privacy: {
        heading: 'Votre mot de passe reste chez vous',
        lead: 'Ce qui arrive à vos données, en mots simples.',
        scopeLabels: { web: 'Application web', ext: 'Extension' },
        cards: [
            {
                title: 'Mode histoire : un souvenir devient votre mot de passe',
                body: "Écrivez une phrase que vous n'oublierez jamais, Keymoji la transforme en mot de passe emoji. Il ne fonctionne que si vous l'activez, et votre histoire n'est envoyée qu'à l'IA de votre choix : Swiss Apertus via Keymoji ou votre propre clé. Avec un compte gratuit : 5 histoires par jour."
            },
            {
                title: 'Créé sur votre appareil',
                body: "Les mots de passe aléatoires proviennent de l'API Web Crypto de votre navigateur, répartis uniformément. Aucun serveur n'intervient."
            },
            {
                title: "L'extension n'envoie rien",
                body: 'Aucune requête réseau, uniquement les autorisations storage, clipboardWrite et activeTab sous Manifest V3.'
            },
            {
                title: 'Aucun compte requis',
                body: "Créez jusqu'à 5 mots de passe par jour sans inscription. Sans compte, nous ne conservons aucun profil vous concernant."
            }
        ],
        policyLabel: 'Lire la politique de confidentialité'
    },
    faq: { heading: 'Questions fréquentes' },
    author: { label: 'Conçu par', profileLabel: "À propos de l'auteur" },
    install: {
        heading: 'Keymoji en application',
        body: "Installez l'application web sur votre téléphone, tablette ou ordinateur : sa propre icône, sa propre fenêtre, à portée d'un geste.",
        button: "Installer l'application"
    }
};

export default fr;
