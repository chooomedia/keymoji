import type { HomeSectionsText } from '../../homeSections';

const es: HomeSectionsText = {
    providers: {
        heading: 'Dónde funcionan las contraseñas emoji',
        lead: 'Estos servicios aceptaron contraseñas emoji en pruebas publicadas. Si un sitio bloquea los emojis, la extensión de Keymoji cambia automáticamente a una frase de contraseña ASCII con guiones.',
        listLabel: 'Servicios que aceptan contraseñas emoji'
    },
    walkthrough: {
        heading: 'Cómo funciona la extensión en tu campo de contraseña',
        lead: 'Tres pasos, todo dentro de tu navegador.',
        linkLabel: 'Descubre la extensión del navegador',
        steps: [
            {
                title: 'Abre cualquier campo de contraseña',
                body: 'Aparece un pequeño activador de Keymoji dentro del campo, aislado en un Shadow DOM cerrado.'
            },
            {
                title: 'Genera con un clic',
                body: 'La contraseña se rellena oculta con puntos. Un clic la muestra y se vuelve a ocultar al salir del campo o al restablecerla.'
            },
            {
                title: 'Cumple las reglas del sitio',
                body: 'Si un sitio limita la longitud o bloquea los emojis, Keymoji cambia a una frase de contraseña ASCII adecuada.'
            }
        ]
    },
    privacy: {
        heading: 'Tu contraseña se queda contigo',
        lead: 'Qué pasa con tus datos, en palabras claras.',
        scopeLabels: { web: 'App web', ext: 'Extensión' },
        cards: [
            {
                title: 'Modo historia: un recuerdo se convierte en tu contraseña',
                body: 'Escribe una frase que nunca olvidarás y Keymoji la convierte en una contraseña emoji. Solo funciona si lo activas, y tu historia solo se envía a la IA que elijas: Swiss Apertus a través de Keymoji o tu propia clave. Con una cuenta gratuita: 5 historias al día.'
            },
            {
                title: 'Creada en tu dispositivo',
                body: 'Las contraseñas aleatorias provienen de la API Web Crypto de tu navegador, distribuidas de forma uniforme. No interviene ningún servidor.'
            },
            {
                title: 'La extensión no envía nada',
                body: 'Cero solicitudes de red, solo los permisos storage, clipboardWrite y activeTab en Manifest V3.'
            },
            {
                title: 'Sin cuenta',
                body: 'Crea hasta 5 contraseñas al día sin registrarte. Sin cuenta, no guardamos ningún perfil tuyo.'
            }
        ],
        policyLabel: 'Leer la política de privacidad'
    },
    faq: { heading: 'Preguntas frecuentes' },
    author: { label: 'Creado por', profileLabel: 'Sobre el autor' },
    install: {
        heading: 'Keymoji como app',
        body: 'Instala la app web en tu móvil, tableta u ordenador: su propio icono, su propia ventana, a un toque.',
        button: 'Instalar app'
    }
};

export default es;
