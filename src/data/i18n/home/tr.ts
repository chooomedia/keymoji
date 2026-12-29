import type { HomeSectionsText } from '../../homeSections';

const tr: HomeSectionsText = {
    providers: {
        heading: 'Emoji şifrelerin çalıştığı yerler',
        lead: 'Bu hizmetler yayımlanmış testlerde emoji şifreleri kabul etti. Bir site emojileri engellerse Keymoji uzantısı otomatik olarak tireli bir ASCII parola ifadesine geçer.',
        listLabel: 'Emoji şifreleri kabul eden hizmetler'
    },
    walkthrough: {
        heading: 'Uzantı şifre alanında nasıl çalışır',
        lead: 'Üç adım, hepsi tarayıcında.',
        linkLabel: 'Tarayıcı uzantısını keşfet',
        steps: [
            {
                title: 'Herhangi bir şifre alanını aç',
                body: 'Alanın içinde, kapalı bir Shadow DOM içinde yalıtılmış küçük bir Keymoji düğmesi belirir.'
            },
            {
                title: 'Tek tıkla oluştur',
                body: 'Şifre noktalarla gizlenmiş olarak girilir. Bir tık onu gösterir, alandan çıkınca veya sıfırlayınca yeniden gizlenir.'
            },
            {
                title: 'Sitenin kurallarına uyar',
                body: 'Bir site uzunluğu sınırlarsa veya emojileri engellerse Keymoji uygun bir ASCII parola ifadesine geçer.'
            }
        ]
    },
    privacy: {
        heading: 'Şifren sende kalır',
        lead: 'Verilerine ne olduğu, açık sözlerle.',
        scopeLabels: { web: 'Web uygulaması', ext: 'Uzantı' },
        cards: [
            {
                title: 'Hikâye modu: bir anı şifren olur',
                body: 'Asla unutmayacağın bir cümle yaz, Keymoji onu bir emoji şifresine dönüştürür. Yalnızca açtığında çalışır ve hikâyen yalnızca seçtiğin yapay zekâya gönderilir: Keymoji üzerinden Swiss Apertus ya da kendi anahtarın. Ücretsiz hesapla: günde 5 hikâye.'
            },
            {
                title: 'Cihazında oluşturulur',
                body: 'Rastgele şifreler tarayıcındaki Web Crypto API ile eşit dağılımlı olarak üretilir. Hiçbir sunucu dahil olmaz.'
            },
            {
                title: 'Uzantı hiçbir şey göndermez',
                body: 'Sıfır ağ isteği, Manifest V3 üzerinde yalnızca storage, clipboardWrite ve activeTab izinleri.'
            },
            {
                title: 'Hesap gerekmez',
                body: 'Kayıt olmadan günde 5 şifreye kadar oluştur. Hesap olmadan senin hakkında profil saklamayız.'
            }
        ],
        policyLabel: 'Gizlilik politikasını oku'
    },
    faq: { heading: 'Sık sorulan sorular' },
    author: { label: 'Geliştiren', profileLabel: 'Yazar hakkında' },
    install: {
        heading: 'Uygulama olarak Keymoji',
        body: 'Web uygulamasını telefonuna, tabletine veya bilgisayarına kur: kendi simgesi, kendi penceresi, bir dokunuş uzağında.',
        button: 'Uygulamayı yükle'
    }
};

export default tr;
