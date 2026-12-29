import type { HomeSectionsText } from '../../homeSections';

const ja: HomeSectionsText = {
    providers: {
        heading: '絵文字パスワードが使えるサービス',
        lead: '公開されたテストで、これらのサービスは絵文字パスワードを受け付けました。サイトが絵文字をブロックする場合、Keymoji拡張機能は自動的にハイフン区切りのASCIIパスフレーズに切り替えます。',
        listLabel: '絵文字パスワードを受け付けるサービス'
    },
    walkthrough: {
        heading: 'パスワード欄での拡張機能の動き',
        lead: '3つのステップ、すべてブラウザ内で完結します。',
        linkLabel: 'ブラウザ拡張機能を見る',
        steps: [
            {
                title: 'パスワード欄を開く',
                body: '欄の中に小さなKeymojiボタンが表示されます。閉じたShadow DOMで分離されています。'
            },
            {
                title: 'ワンクリックで生成',
                body: 'パスワードは伏せ字で入力されます。クリックで表示し、欄を離れるかリセットすると再び隠れます。'
            },
            {
                title: 'サイトのルールに合わせる',
                body: 'サイトが文字数を制限したり絵文字をブロックしたりする場合、Keymojiは適切なASCIIパスフレーズに切り替えます。'
            }
        ]
    },
    privacy: {
        heading: 'パスワードはあなたの手元に',
        lead: 'あなたのデータがどう扱われるか、わかりやすく説明します。',
        scopeLabels: { web: 'Webアプリ', ext: '拡張機能' },
        cards: [
            {
                title: 'ストーリーモード:思い出がパスワードになる',
                body: '決して忘れない一文を書くと、Keymojiが絵文字パスワードに変えます。オンにしたときだけ動作し、ストーリーはあなたが選んだAIにだけ送られます:Keymoji経由のSwiss Apertus、またはご自身のキー。無料アカウントで1日5ストーリーまで。'
            },
            {
                title: 'あなたの端末で生成',
                body: 'ランダムなパスワードはブラウザのWeb Crypto APIで均等な分布で生成されます。サーバーは関与しません。'
            },
            {
                title: '拡張機能は何も送信しません',
                body: 'ネットワーク通信はゼロ。Manifest V3で使う権限はstorage、clipboardWrite、activeTabのみです。'
            },
            {
                title: 'アカウント不要',
                body: '登録なしで1日5つまでパスワードを作成できます。アカウントがなければ、あなたのプロフィールは保存されません。'
            }
        ],
        policyLabel: 'プライバシーポリシーを読む'
    },
    faq: { heading: 'よくある質問' },
    author: { label: '開発者', profileLabel: '開発者について' },
    install: {
        heading: 'アプリとしてのKeymoji',
        body: 'スマホ、タブレット、パソコンにWebアプリをインストール:専用アイコン、専用ウィンドウで、ワンタップで開けます。',
        button: 'アプリをインストール'
    }
};

export default ja;
