import type { HomeSectionsText } from '../../homeSections';

const ko: HomeSectionsText = {
    providers: {
        heading: '이모지 비밀번호를 쓸 수 있는 곳',
        lead: '이 서비스들은 공개된 테스트에서 이모지 비밀번호를 받아들였습니다. 사이트가 이모지를 막으면 Keymoji 확장 프로그램이 자동으로 하이픈으로 연결된 ASCII 암호 문구로 전환합니다.',
        listLabel: '이모지 비밀번호를 허용하는 서비스'
    },
    walkthrough: {
        heading: '비밀번호 입력란에서 확장 프로그램이 작동하는 방식',
        lead: '세 단계, 모두 브라우저 안에서.',
        linkLabel: '브라우저 확장 프로그램 살펴보기',
        steps: [
            {
                title: '아무 비밀번호 입력란이나 열기',
                body: '입력란 안에 작은 Keymoji 버튼이 나타나며, 닫힌 Shadow DOM으로 분리되어 있습니다.'
            },
            {
                title: '한 번의 클릭으로 생성',
                body: '비밀번호는 점으로 가려진 채 입력됩니다. 클릭하면 보이고, 입력란을 벗어나거나 초기화하면 다시 가려집니다.'
            },
            {
                title: '사이트 규칙에 맞춤',
                body: '사이트가 길이를 제한하거나 이모지를 막으면 Keymoji가 알맞은 ASCII 암호 문구로 전환합니다.'
            }
        ]
    },
    privacy: {
        heading: '비밀번호는 당신 곁에',
        lead: '데이터가 어떻게 처리되는지 쉬운 말로 설명합니다.',
        scopeLabels: { web: '웹 앱', ext: '확장 프로그램' },
        cards: [
            {
                title: '스토리 모드: 추억이 비밀번호가 됩니다',
                body: '절대 잊지 못할 문장을 쓰면 Keymoji가 이모지 비밀번호로 바꿔 줍니다. 켰을 때만 작동하며, 스토리는 당신이 고른 AI에만 전송됩니다: Keymoji를 통한 Swiss Apertus 또는 당신의 키. 무료 계정으로 하루 5개 스토리.'
            },
            {
                title: '당신의 기기에서 생성',
                body: '무작위 비밀번호는 브라우저의 Web Crypto API로 고르게 분포되어 만들어집니다. 서버는 관여하지 않습니다.'
            },
            {
                title: '확장 프로그램은 아무것도 보내지 않습니다',
                body: '네트워크 요청 0건, Manifest V3에서 storage, clipboardWrite, activeTab 권한만 사용합니다.'
            },
            {
                title: '계정 불필요',
                body: '가입 없이 하루 최대 5개의 비밀번호를 만들 수 있습니다. 계정이 없으면 당신의 프로필을 저장하지 않습니다.'
            }
        ],
        policyLabel: '개인정보 처리방침 읽기'
    },
    faq: { heading: '자주 묻는 질문' },
    author: { label: '만든 사람', profileLabel: '개발자 소개' },
    install: {
        heading: '앱으로 쓰는 Keymoji',
        body: '휴대폰, 태블릿, 컴퓨터에 웹 앱을 설치하세요: 전용 아이콘, 전용 창, 한 번의 탭.',
        button: '앱 설치'
    }
};

export default ko;
