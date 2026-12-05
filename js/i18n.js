/* ──────────────────────────────────────────────────────────────
 * 매매주 홈페이지 다국어(i18n)
 *
 * 언어 결정 순서
 *   1) 주소의 ?lang=xx            (공유 링크용, 예: ?lang=en)
 *   2) 사용자가 직접 고른 언어     (localStorage 'ewj_lang')
 *   3) 컴퓨터/브라우저 설정 언어   (navigator.languages 순서대로)
 *   4) 그래도 없으면 영어(en)      — 한국어 사용자는 3)에서 ko로 잡힘
 *
 * 화면의 글자는 HTML에 data-i18n="키" 로 표시하고,
 * 아래 DICT 의 같은 키 값으로 바뀝니다.
 * 새 언어 추가: DICT 에 블록 하나 + LANGS 에 한 줄 추가하면 끝.
 * ────────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  var LANGS = [
    { code: 'ko', name: '한국어' },
    { code: 'en', name: 'English' },
    { code: 'ja', name: '日本語' },
    { code: 'zh', name: '中文' },
    { code: 'es', name: 'Español' },
    { code: 'fr', name: 'Français' },
    { code: 'sw', name: 'Kiswahili' }
  ];
  var FALLBACK = 'en';
  var STORE_KEY = 'ewj_lang';

  var DICT = {
    ko: {
      'meta.title': '매매주 · 매일 매일을 주님께',
      'meta.desc': '매일 경건생활에 필요한 기도, 찬양, 성경, 설교를 한 곳에 모았습니다',
      'brand.name': '매매주',
      'brand.tagline': '매일 매일을 주님께',

      'nav.about': '매매주 소개',
      'nav.about.intro': '매매주는?',
      'nav.about.install': '앱 설치',
      'nav.about.app': '매매주 앱 열기',
      'nav.word': '말씀',
      'nav.word.sermon': '설교',
      'nav.word.books': '저서별 설교',
      'nav.word.bible': '성경',
      'nav.healing': '치유',
      'nav.healing.videos': '치유 영상',
      'nav.healing.find': '치유간증 찾기',
      'nav.devotion': '경건생활',
      'nav.devotion.prayer': '기도',
      'nav.devotion.praise': '찬양',
      'nav.church': '교회',
      'nav.church.branch': '지교회 찾기',
      'nav.church.links': '바로가기',
      'nav.church.truth': '진실의 방',
      'nav.church.official': '사랑하는교회 홈페이지',
      'nav.notice': '공지',
      'nav.menu': '전체메뉴',
      'nav.close': '닫기',

      'lang.label': '언어',
      'lang.auto': '자동 (컴퓨터 설정)',
      'lang.contentNote': '영상 제목과 공지 등 일부 콘텐츠는 한국어로 제공됩니다.',

      'hero.eyebrow': 'EVERYDAY WITH JESUS',
      'hero.title': '매일 매일을 주님께',
      'hero.desc': '기도, 찬양, 성경, 설교를 한 곳에서. 하루의 시작과 끝을 주님과 함께하세요.',
      'hero.cta.sermon': '오늘의 설교 듣기',
      'hero.cta.prayer': '함께 기도하기',
      'hero.verse': '예수 그리스도는 어제나 오늘이나 영원토록 동일하시니라',
      'hero.verseRef': '히브리서 13:8',

      'quick.prayer': '매일 기도',
      'quick.praise': '찬양',
      'quick.bible': '성경 통독',
      'quick.healfind': '치유간증 찾기',
      'quick.branch': '지교회 찾기',
      'quick.install': '앱 설치',

      'sec.notice': '공지사항',
      'sec.notice.sub': '매매주의 새로운 소식',
      'sec.sermon': '설교',
      'sec.sermon.sub': '살아 있는 말씀으로 하루를 채우세요',
      'sec.books': '저서별 설교',
      'sec.books.sub': '책으로 만나는 말씀',
      'sec.healing': '치유',
      'sec.healing.sub': '하나님이 일으키신 치유와 간증',
      'sec.devotion': '경건생활',
      'sec.devotion.sub': '기도 · 찬양 · 성경',
      'sec.branch': '지교회 찾기',
      'sec.branch.sub': '가까운 사랑하는교회를 찾아보세요',
      'sec.links': '바로가기',
      'sec.links.sub': '함께 보면 좋은 곳',
      'sec.truth': '진실의 방',
      'sec.truth.sub': '듣는 귀가 필요한 분께',
      'sec.about': '매매주는?',
      'sec.about.body': '매매주(Everyday with Jesus)는 매일의 경건생활에 필요한 기도, 찬양, 성경 통독, 설교 영상을 한 곳에 모은 공간입니다. 스마트폰에 앱처럼 설치해 언제 어디서나 말씀과 가까이 지낼 수 있습니다.',

      'healfind.disability': '장애별 치유간증',
      'healfind.condition': '질환별 치유간증',
      'healfind.disease': '질병별 치유간증',
      'healfind.desc': '장애·질환·질병별로 치유간증 영상을 모아 보실 수 있어요.',

      'common.more': '더보기',
      'common.watchYT': 'YouTube에서 보기',
      'common.play': '재생',
      'common.loading': '불러오는 중...',
      'common.empty': '등록된 항목이 없습니다',
      'common.noNotice': '공지사항이 없습니다',
      'common.readMore': '자세히 보기',
      'common.share': '공유하기',
      'common.copied': '링크가 복사되었습니다',
      'common.open': '열기',
      'common.playlist': 'YouTube 재생목록',

      'branch.search': '지역, 교회 이름으로 검색',
      'branch.call': '전화',
      'branch.map': '지도',
      'branch.none': '검색 결과가 없습니다',
      'branch.count': '{n}곳',

      'install.title': '앱처럼 설치하기',
      'install.android': '안드로이드: 크롬 메뉴(⋮) → "홈 화면에 추가"',
      'install.ios': '아이폰: 사파리 공유(□↑) → "홈 화면에 추가"',
      'install.button': '지금 설치',

      'support.coupang': '쿠팡쇼핑으로 아프리카 후원하기',

      'footer.desc': '매일 경건생활에 필요한 기도, 찬양, 성경, 설교를 한 곳에 모았습니다.',
      'footer.links': '관련 사이트',
      'footer.contact': '문의',
      'footer.admin': '관리자',
      'footer.copy': '© Everyday with Jesus · everydaywjesus.com'
    },

    en: {
      'meta.title': 'Everyday with Jesus',
      'meta.desc': 'Prayer, worship, Bible reading and sermons for your daily walk with God — all in one place.',
      'brand.name': 'Everyday with Jesus',
      'brand.tagline': 'Every day, to the Lord',

      'nav.about': 'About',
      'nav.about.intro': 'What is EWJ?',
      'nav.about.install': 'Install App',
      'nav.about.app': 'Open the App',
      'nav.word': 'The Word',
      'nav.word.sermon': 'Sermons',
      'nav.word.books': 'Sermons by Book',
      'nav.word.bible': 'Bible',
      'nav.healing': 'Healing',
      'nav.healing.videos': 'Healing Videos',
      'nav.healing.find': 'Find Testimonies',
      'nav.devotion': 'Devotion',
      'nav.devotion.prayer': 'Prayer',
      'nav.devotion.praise': 'Worship',
      'nav.church': 'Church',
      'nav.church.branch': 'Find a Church',
      'nav.church.links': 'Quick Links',
      'nav.church.truth': 'Room of Truth',
      'nav.church.official': 'Beloved Church Website',
      'nav.notice': 'News',
      'nav.menu': 'Menu',
      'nav.close': 'Close',

      'lang.label': 'Language',
      'lang.auto': 'Auto (system setting)',
      'lang.contentNote': 'Some content, such as video titles and notices, is provided in Korean.',

      'hero.eyebrow': 'EVERYDAY WITH JESUS',
      'hero.title': 'Every day, to the Lord',
      'hero.desc': 'Prayer, worship, Scripture and sermons in one place. Begin and end each day with Jesus.',
      'hero.cta.sermon': "Listen to Today's Sermon",
      'hero.cta.prayer': 'Pray with Us',
      'hero.verse': 'Jesus Christ is the same yesterday, and to day, and for ever.',
      'hero.verseRef': 'Hebrews 13:8',

      'quick.prayer': 'Daily Prayer',
      'quick.praise': 'Worship',
      'quick.bible': 'Bible Reading',
      'quick.healfind': 'Find Testimonies',
      'quick.branch': 'Find a Church',
      'quick.install': 'Install App',

      'sec.notice': 'Announcements',
      'sec.notice.sub': 'Latest news from EWJ',
      'sec.sermon': 'Sermons',
      'sec.sermon.sub': 'Fill your day with the living Word',
      'sec.books': 'Sermons by Book',
      'sec.books.sub': 'The Word, through books',
      'sec.healing': 'Healing',
      'sec.healing.sub': 'Healings and testimonies God has brought about',
      'sec.devotion': 'Devotion',
      'sec.devotion.sub': 'Prayer · Worship · Bible',
      'sec.branch': 'Find a Church',
      'sec.branch.sub': 'Find a Beloved Church near you',
      'sec.links': 'Quick Links',
      'sec.links.sub': 'More places worth visiting',
      'sec.truth': 'Room of Truth',
      'sec.truth.sub': 'For those with ears to hear',
      'sec.about': 'What is EWJ?',
      'sec.about.body': 'Everyday with Jesus gathers prayer, worship, Bible reading and sermon videos for your daily devotional life in one place. Install it on your phone like an app and stay close to the Word wherever you are.',

      'healfind.disability': 'By Disability',
      'healfind.condition': 'By Condition',
      'healfind.disease': 'By Disease',
      'healfind.desc': 'Browse healing testimony videos grouped by disability, condition and disease.',

      'common.more': 'More',
      'common.watchYT': 'Watch on YouTube',
      'common.play': 'Play',
      'common.loading': 'Loading...',
      'common.empty': 'Nothing here yet',
      'common.noNotice': 'No announcements',
      'common.readMore': 'Read more',
      'common.share': 'Share',
      'common.copied': 'Link copied',
      'common.open': 'Open',
      'common.playlist': 'YouTube Playlist',

      'branch.search': 'Search by city or church name',
      'branch.call': 'Call',
      'branch.map': 'Map',
      'branch.none': 'No results',
      'branch.count': '{n} churches',

      'install.title': 'Install as an App',
      'install.android': 'Android: Chrome menu (⋮) → "Add to Home screen"',
      'install.ios': 'iPhone: Safari Share (□↑) → "Add to Home Screen"',
      'install.button': 'Install now',

      'support.coupang': 'Support Africa by shopping on Coupang',

      'footer.desc': 'Prayer, worship, Bible reading and sermons for your daily walk with God — all in one place.',
      'footer.links': 'Related Sites',
      'footer.contact': 'Contact',
      'footer.admin': 'Admin',
      'footer.copy': '© Everyday with Jesus · everydaywjesus.com'
    },

    ja: {
      'meta.title': '毎日イエスと共に',
      'meta.desc': '日々の信仰生活に必要な祈り、賛美、聖書、説教をひとつにまとめました。',
      'brand.name': '毎日イエスと共に',
      'brand.tagline': '毎日を主に',

      'nav.about': '紹介',
      'nav.about.intro': 'EWJとは',
      'nav.about.install': 'アプリをインストール',
      'nav.about.app': 'アプリを開く',
      'nav.word': '御言葉',
      'nav.word.sermon': '説教',
      'nav.word.books': '著書別説教',
      'nav.word.bible': '聖書',
      'nav.healing': '癒し',
      'nav.healing.videos': '癒しの動画',
      'nav.healing.find': '癒しの証しを探す',
      'nav.devotion': '信仰生活',
      'nav.devotion.prayer': '祈り',
      'nav.devotion.praise': '賛美',
      'nav.church': '教会',
      'nav.church.branch': '支教会を探す',
      'nav.church.links': 'リンク集',
      'nav.church.truth': '真実の部屋',
      'nav.church.official': '愛する教会ホームページ',
      'nav.notice': 'お知らせ',
      'nav.menu': 'メニュー',
      'nav.close': '閉じる',

      'lang.label': '言語',
      'lang.auto': '自動（システム設定）',
      'lang.contentNote': '動画タイトルやお知らせなど一部のコンテンツは韓国語で提供されます。',

      'hero.eyebrow': 'EVERYDAY WITH JESUS',
      'hero.title': '毎日を主に',
      'hero.desc': '祈り、賛美、聖書、説教をひとつの場所で。一日の始まりと終わりを主と共に。',
      'hero.cta.sermon': '今日の説教を聞く',
      'hero.cta.prayer': '共に祈る',
      'hero.verse': 'イエス・キリストは、きのうも、きょうも、いつまでも同じです。',
      'hero.verseRef': 'ヘブル人への手紙 13:8',

      'quick.prayer': '毎日の祈り',
      'quick.praise': '賛美',
      'quick.bible': '聖書通読',
      'quick.healfind': '癒しの証し',
      'quick.branch': '支教会を探す',
      'quick.install': 'アプリ',

      'sec.notice': 'お知らせ',
      'sec.notice.sub': 'EWJの最新情報',
      'sec.sermon': '説教',
      'sec.sermon.sub': '生きた御言葉で一日を満たしましょう',
      'sec.books': '著書別説教',
      'sec.books.sub': '本で出会う御言葉',
      'sec.healing': '癒し',
      'sec.healing.sub': '神様が起こされた癒しと証し',
      'sec.devotion': '信仰生活',
      'sec.devotion.sub': '祈り · 賛美 · 聖書',
      'sec.branch': '支教会を探す',
      'sec.branch.sub': 'お近くの愛する教会を探してみましょう',
      'sec.links': 'リンク集',
      'sec.links.sub': 'あわせて見たいサイト',
      'sec.truth': '真実の部屋',
      'sec.truth.sub': '聞く耳を持つ方へ',
      'sec.about': 'EWJとは',
      'sec.about.body': '「毎日イエスと共に（Everyday with Jesus）」は、日々の信仰生活に必要な祈り、賛美、聖書通読、説教動画をひとつにまとめた場所です。スマートフォンにアプリのようにインストールして、いつでもどこでも御言葉に親しめます。',

      'healfind.disability': '障がい別の証し',
      'healfind.condition': '疾患別の証し',
      'healfind.disease': '病気別の証し',
      'healfind.desc': '障がい・疾患・病気別に癒しの証し動画をご覧いただけます。',

      'common.more': 'もっと見る',
      'common.watchYT': 'YouTubeで見る',
      'common.play': '再生',
      'common.loading': '読み込み中...',
      'common.empty': '登録された項目はありません',
      'common.noNotice': 'お知らせはありません',
      'common.readMore': '詳しく見る',
      'common.share': '共有',
      'common.copied': 'リンクをコピーしました',
      'common.open': '開く',
      'common.playlist': 'YouTube再生リスト',

      'branch.search': '地域・教会名で検索',
      'branch.call': '電話',
      'branch.map': '地図',
      'branch.none': '検索結果がありません',
      'branch.count': '{n}か所',

      'install.title': 'アプリとしてインストール',
      'install.android': 'Android：Chromeメニュー（⋮）→「ホーム画面に追加」',
      'install.ios': 'iPhone：Safari共有（□↑）→「ホーム画面に追加」',
      'install.button': '今すぐインストール',

      'support.coupang': 'Coupangでのお買い物でアフリカを支援',

      'footer.desc': '日々の信仰生活に必要な祈り、賛美、聖書、説教をひとつにまとめました。',
      'footer.links': '関連サイト',
      'footer.contact': 'お問い合わせ',
      'footer.admin': '管理者',
      'footer.copy': '© Everyday with Jesus · everydaywjesus.com'
    },

    zh: {
      'meta.title': '天天与主同行',
      'meta.desc': '日常灵修所需的祷告、赞美、圣经与讲道，汇集于一处。',
      'brand.name': '天天与主同行',
      'brand.tagline': '每一天都献给主',

      'nav.about': '简介',
      'nav.about.intro': '关于我们',
      'nav.about.install': '安装应用',
      'nav.about.app': '打开应用',
      'nav.word': '圣言',
      'nav.word.sermon': '讲道',
      'nav.word.books': '按著作讲道',
      'nav.word.bible': '圣经',
      'nav.healing': '医治',
      'nav.healing.videos': '医治视频',
      'nav.healing.find': '查找医治见证',
      'nav.devotion': '灵修生活',
      'nav.devotion.prayer': '祷告',
      'nav.devotion.praise': '赞美',
      'nav.church': '教会',
      'nav.church.branch': '查找分堂',
      'nav.church.links': '快捷链接',
      'nav.church.truth': '真理之屋',
      'nav.church.official': '爱的教会官网',
      'nav.notice': '公告',
      'nav.menu': '菜单',
      'nav.close': '关闭',

      'lang.label': '语言',
      'lang.auto': '自动（系统设置）',
      'lang.contentNote': '视频标题、公告等部分内容以韩语提供。',

      'hero.eyebrow': 'EVERYDAY WITH JESUS',
      'hero.title': '每一天都献给主',
      'hero.desc': '祷告、赞美、圣经、讲道，尽在一处。与主一同开始、结束每一天。',
      'hero.cta.sermon': '收听今日讲道',
      'hero.cta.prayer': '一同祷告',
      'hero.verse': '耶稣基督昨日、今日、一直到永远，是一样的。',
      'hero.verseRef': '希伯来书 13:8',

      'quick.prayer': '每日祷告',
      'quick.praise': '赞美',
      'quick.bible': '通读圣经',
      'quick.healfind': '医治见证',
      'quick.branch': '查找分堂',
      'quick.install': '安装应用',

      'sec.notice': '公告',
      'sec.notice.sub': '最新消息',
      'sec.sermon': '讲道',
      'sec.sermon.sub': '用活泼的话语充满每一天',
      'sec.books': '按著作讲道',
      'sec.books.sub': '从书中遇见神的话语',
      'sec.healing': '医治',
      'sec.healing.sub': '神所成就的医治与见证',
      'sec.devotion': '灵修生活',
      'sec.devotion.sub': '祷告 · 赞美 · 圣经',
      'sec.branch': '查找分堂',
      'sec.branch.sub': '寻找离您最近的爱的教会',
      'sec.links': '快捷链接',
      'sec.links.sub': '值得一看的网站',
      'sec.truth': '真理之屋',
      'sec.truth.sub': '献给有耳可听的人',
      'sec.about': '关于我们',
      'sec.about.body': '“天天与主同行（Everyday with Jesus）”将日常灵修所需的祷告、赞美、圣经通读和讲道视频汇集于一处。您可以像应用一样把它安装到手机上，随时随地亲近神的话语。',

      'healfind.disability': '按残障分类',
      'healfind.condition': '按症状分类',
      'healfind.disease': '按疾病分类',
      'healfind.desc': '可按残障、症状、疾病分类浏览医治见证视频。',

      'common.more': '更多',
      'common.watchYT': '在 YouTube 观看',
      'common.play': '播放',
      'common.loading': '加载中...',
      'common.empty': '暂无内容',
      'common.noNotice': '暂无公告',
      'common.readMore': '查看详情',
      'common.share': '分享',
      'common.copied': '链接已复制',
      'common.open': '打开',
      'common.playlist': 'YouTube 播放列表',

      'branch.search': '按地区或教会名称搜索',
      'branch.call': '电话',
      'branch.map': '地图',
      'branch.none': '没有搜索结果',
      'branch.count': '{n} 处',

      'install.title': '像应用一样安装',
      'install.android': 'Android：Chrome 菜单（⋮）→“添加到主屏幕”',
      'install.ios': 'iPhone：Safari 分享（□↑）→“添加到主屏幕”',
      'install.button': '立即安装',

      'support.coupang': '通过 Coupang 购物支援非洲',

      'footer.desc': '日常灵修所需的祷告、赞美、圣经与讲道，汇集于一处。',
      'footer.links': '相关网站',
      'footer.contact': '联系我们',
      'footer.admin': '管理员',
      'footer.copy': '© Everyday with Jesus · everydaywjesus.com'
    },

    es: {
      'meta.title': 'Cada día con Jesús',
      'meta.desc': 'Oración, alabanza, Biblia y predicaciones para tu vida devocional diaria, todo en un solo lugar.',
      'brand.name': 'Cada día con Jesús',
      'brand.tagline': 'Cada día, para el Señor',

      'nav.about': 'Acerca de',
      'nav.about.intro': '¿Qué es EWJ?',
      'nav.about.install': 'Instalar la app',
      'nav.about.app': 'Abrir la app',
      'nav.word': 'La Palabra',
      'nav.word.sermon': 'Predicaciones',
      'nav.word.books': 'Predicaciones por libro',
      'nav.word.bible': 'Biblia',
      'nav.healing': 'Sanidad',
      'nav.healing.videos': 'Videos de sanidad',
      'nav.healing.find': 'Buscar testimonios',
      'nav.devotion': 'Devocional',
      'nav.devotion.prayer': 'Oración',
      'nav.devotion.praise': 'Alabanza',
      'nav.church': 'Iglesia',
      'nav.church.branch': 'Buscar una iglesia',
      'nav.church.links': 'Enlaces',
      'nav.church.truth': 'Sala de la verdad',
      'nav.church.official': 'Sitio de Beloved Church',
      'nav.notice': 'Avisos',
      'nav.menu': 'Menú',
      'nav.close': 'Cerrar',

      'lang.label': 'Idioma',
      'lang.auto': 'Automático (sistema)',
      'lang.contentNote': 'Parte del contenido, como títulos de videos y avisos, está en coreano.',

      'hero.eyebrow': 'EVERYDAY WITH JESUS',
      'hero.title': 'Cada día, para el Señor',
      'hero.desc': 'Oración, alabanza, Escritura y predicaciones en un solo lugar. Comienza y termina cada día con Jesús.',
      'hero.cta.sermon': 'Escuchar la predicación de hoy',
      'hero.cta.prayer': 'Orar juntos',
      'hero.verse': 'Jesucristo es el mismo ayer, y hoy, y por los siglos.',
      'hero.verseRef': 'Hebreos 13:8',

      'quick.prayer': 'Oración diaria',
      'quick.praise': 'Alabanza',
      'quick.bible': 'Lectura bíblica',
      'quick.healfind': 'Testimonios',
      'quick.branch': 'Buscar iglesia',
      'quick.install': 'Instalar app',

      'sec.notice': 'Avisos',
      'sec.notice.sub': 'Las últimas noticias',
      'sec.sermon': 'Predicaciones',
      'sec.sermon.sub': 'Llena tu día con la Palabra viva',
      'sec.books': 'Predicaciones por libro',
      'sec.books.sub': 'La Palabra a través de los libros',
      'sec.healing': 'Sanidad',
      'sec.healing.sub': 'Sanidades y testimonios que Dios ha obrado',
      'sec.devotion': 'Vida devocional',
      'sec.devotion.sub': 'Oración · Alabanza · Biblia',
      'sec.branch': 'Buscar una iglesia',
      'sec.branch.sub': 'Encuentra una Beloved Church cerca de ti',
      'sec.links': 'Enlaces',
      'sec.links.sub': 'Otros sitios recomendados',
      'sec.truth': 'Sala de la verdad',
      'sec.truth.sub': 'Para quienes tienen oídos para oír',
      'sec.about': '¿Qué es EWJ?',
      'sec.about.body': 'Cada día con Jesús (Everyday with Jesus) reúne en un solo lugar oración, alabanza, lectura bíblica y videos de predicaciones para tu vida devocional. Instálalo en tu teléfono como una app y mantente cerca de la Palabra dondequiera que estés.',

      'healfind.disability': 'Por discapacidad',
      'healfind.condition': 'Por afección',
      'healfind.disease': 'Por enfermedad',
      'healfind.desc': 'Explora testimonios de sanidad agrupados por discapacidad, afección y enfermedad.',

      'common.more': 'Ver más',
      'common.watchYT': 'Ver en YouTube',
      'common.play': 'Reproducir',
      'common.loading': 'Cargando...',
      'common.empty': 'Aún no hay elementos',
      'common.noNotice': 'No hay avisos',
      'common.readMore': 'Leer más',
      'common.share': 'Compartir',
      'common.copied': 'Enlace copiado',
      'common.open': 'Abrir',
      'common.playlist': 'Lista de YouTube',

      'branch.search': 'Buscar por ciudad o nombre',
      'branch.call': 'Llamar',
      'branch.map': 'Mapa',
      'branch.none': 'Sin resultados',
      'branch.count': '{n} iglesias',

      'install.title': 'Instalar como app',
      'install.android': 'Android: menú de Chrome (⋮) → "Añadir a pantalla de inicio"',
      'install.ios': 'iPhone: Compartir en Safari (□↑) → "Añadir a inicio"',
      'install.button': 'Instalar ahora',

      'support.coupang': 'Apoya a África comprando en Coupang',

      'footer.desc': 'Oración, alabanza, Biblia y predicaciones para tu vida devocional diaria, todo en un solo lugar.',
      'footer.links': 'Sitios relacionados',
      'footer.contact': 'Contacto',
      'footer.admin': 'Administrador',
      'footer.copy': '© Everyday with Jesus · everydaywjesus.com'
    },

    fr: {
      'meta.title': 'Chaque jour avec Jésus',
      'meta.desc': 'Prière, louange, Bible et prédications pour votre vie de dévotion quotidienne, réunies en un seul lieu.',
      'brand.name': 'Chaque jour avec Jésus',
      'brand.tagline': 'Chaque jour, au Seigneur',

      'nav.about': 'À propos',
      'nav.about.intro': "Qu'est-ce qu'EWJ ?",
      'nav.about.install': "Installer l'app",
      'nav.about.app': "Ouvrir l'app",
      'nav.word': 'La Parole',
      'nav.word.sermon': 'Prédications',
      'nav.word.books': 'Prédications par livre',
      'nav.word.bible': 'Bible',
      'nav.healing': 'Guérison',
      'nav.healing.videos': 'Vidéos de guérison',
      'nav.healing.find': 'Trouver un témoignage',
      'nav.devotion': 'Dévotion',
      'nav.devotion.prayer': 'Prière',
      'nav.devotion.praise': 'Louange',
      'nav.church': 'Église',
      'nav.church.branch': 'Trouver une église',
      'nav.church.links': 'Liens utiles',
      'nav.church.truth': 'Salle de la vérité',
      'nav.church.official': 'Site de Beloved Church',
      'nav.notice': 'Annonces',
      'nav.menu': 'Menu',
      'nav.close': 'Fermer',

      'lang.label': 'Langue',
      'lang.auto': 'Automatique (système)',
      'lang.contentNote': 'Certains contenus, comme les titres de vidéos et les annonces, sont en coréen.',

      'hero.eyebrow': 'EVERYDAY WITH JESUS',
      'hero.title': 'Chaque jour, au Seigneur',
      'hero.desc': 'Prière, louange, Écritures et prédications en un seul lieu. Commencez et terminez chaque jour avec Jésus.',
      'hero.cta.sermon': "Écouter la prédication du jour",
      'hero.cta.prayer': 'Prier ensemble',
      'hero.verse': 'Jésus-Christ est le même hier, aujourd’hui, et éternellement.',
      'hero.verseRef': 'Hébreux 13:8',

      'quick.prayer': 'Prière du jour',
      'quick.praise': 'Louange',
      'quick.bible': 'Lecture biblique',
      'quick.healfind': 'Témoignages',
      'quick.branch': 'Trouver une église',
      'quick.install': "Installer l'app",

      'sec.notice': 'Annonces',
      'sec.notice.sub': 'Les dernières nouvelles',
      'sec.sermon': 'Prédications',
      'sec.sermon.sub': 'Remplissez votre journée de la Parole vivante',
      'sec.books': 'Prédications par livre',
      'sec.books.sub': 'La Parole à travers les livres',
      'sec.healing': 'Guérison',
      'sec.healing.sub': 'Guérisons et témoignages accomplis par Dieu',
      'sec.devotion': 'Vie de dévotion',
      'sec.devotion.sub': 'Prière · Louange · Bible',
      'sec.branch': 'Trouver une église',
      'sec.branch.sub': 'Trouvez une Beloved Church près de chez vous',
      'sec.links': 'Liens utiles',
      'sec.links.sub': 'Autres sites à découvrir',
      'sec.truth': 'Salle de la vérité',
      'sec.truth.sub': 'Pour ceux qui ont des oreilles pour entendre',
      'sec.about': "Qu'est-ce qu'EWJ ?",
      'sec.about.body': "Chaque jour avec Jésus (Everyday with Jesus) rassemble en un seul lieu la prière, la louange, la lecture de la Bible et des vidéos de prédications pour votre vie de dévotion. Installez-le sur votre téléphone comme une application et restez proche de la Parole où que vous soyez.",

      'healfind.disability': 'Par handicap',
      'healfind.condition': 'Par affection',
      'healfind.disease': 'Par maladie',
      'healfind.desc': 'Parcourez les témoignages de guérison classés par handicap, affection et maladie.',

      'common.more': 'Voir plus',
      'common.watchYT': 'Voir sur YouTube',
      'common.play': 'Lire',
      'common.loading': 'Chargement...',
      'common.empty': 'Aucun élément pour le moment',
      'common.noNotice': 'Aucune annonce',
      'common.readMore': 'En savoir plus',
      'common.share': 'Partager',
      'common.copied': 'Lien copié',
      'common.open': 'Ouvrir',
      'common.playlist': 'Playlist YouTube',

      'branch.search': 'Rechercher par ville ou nom',
      'branch.call': 'Appeler',
      'branch.map': 'Carte',
      'branch.none': 'Aucun résultat',
      'branch.count': '{n} églises',

      'install.title': 'Installer comme une app',
      'install.android': "Android : menu Chrome (⋮) → « Ajouter à l'écran d'accueil »",
      'install.ios': "iPhone : Partager dans Safari (□↑) → « Sur l'écran d'accueil »",
      'install.button': 'Installer',

      'support.coupang': "Soutenez l'Afrique en achetant sur Coupang",

      'footer.desc': 'Prière, louange, Bible et prédications pour votre vie de dévotion quotidienne, réunies en un seul lieu.',
      'footer.links': 'Sites associés',
      'footer.contact': 'Contact',
      'footer.admin': 'Administration',
      'footer.copy': '© Everyday with Jesus · everydaywjesus.com'
    },

    sw: {
      'meta.title': 'Kila Siku na Yesu',
      'meta.desc': 'Maombi, sifa, Biblia na mahubiri kwa maisha yako ya ibada ya kila siku — mahali pamoja.',
      'brand.name': 'Kila Siku na Yesu',
      'brand.tagline': 'Kila siku kwa Bwana',

      'nav.about': 'Kuhusu',
      'nav.about.intro': 'EWJ ni nini?',
      'nav.about.install': 'Sakinisha Programu',
      'nav.about.app': 'Fungua Programu',
      'nav.word': 'Neno',
      'nav.word.sermon': 'Mahubiri',
      'nav.word.books': 'Mahubiri kwa Kitabu',
      'nav.word.bible': 'Biblia',
      'nav.healing': 'Uponyaji',
      'nav.healing.videos': 'Video za Uponyaji',
      'nav.healing.find': 'Tafuta Shuhuda',
      'nav.devotion': 'Ibada',
      'nav.devotion.prayer': 'Maombi',
      'nav.devotion.praise': 'Sifa',
      'nav.church': 'Kanisa',
      'nav.church.branch': 'Tafuta Kanisa',
      'nav.church.links': 'Viungo',
      'nav.church.truth': 'Chumba cha Ukweli',
      'nav.church.official': 'Tovuti ya Beloved Church',
      'nav.notice': 'Matangazo',
      'nav.menu': 'Menyu',
      'nav.close': 'Funga',

      'lang.label': 'Lugha',
      'lang.auto': 'Otomatiki (mfumo)',
      'lang.contentNote': 'Baadhi ya maudhui, kama majina ya video na matangazo, yako kwa Kikorea.',

      'hero.eyebrow': 'EVERYDAY WITH JESUS',
      'hero.title': 'Kila siku kwa Bwana',
      'hero.desc': 'Maombi, sifa, Maandiko na mahubiri mahali pamoja. Anza na umalize kila siku pamoja na Yesu.',
      'hero.cta.sermon': 'Sikiliza Mahubiri ya Leo',
      'hero.cta.prayer': 'Omba Pamoja Nasi',
      'hero.verse': 'Yesu Kristo ni yeye yule jana na leo na hata milele.',
      'hero.verseRef': 'Waebrania 13:8',

      'quick.prayer': 'Maombi ya Kila Siku',
      'quick.praise': 'Sifa',
      'quick.bible': 'Kusoma Biblia',
      'quick.healfind': 'Shuhuda',
      'quick.branch': 'Tafuta Kanisa',
      'quick.install': 'Programu',

      'sec.notice': 'Matangazo',
      'sec.notice.sub': 'Habari za hivi karibuni',
      'sec.sermon': 'Mahubiri',
      'sec.sermon.sub': 'Jaza siku yako kwa Neno lililo hai',
      'sec.books': 'Mahubiri kwa Kitabu',
      'sec.books.sub': 'Neno kupitia vitabu',
      'sec.healing': 'Uponyaji',
      'sec.healing.sub': 'Uponyaji na shuhuda alizotenda Mungu',
      'sec.devotion': 'Maisha ya Ibada',
      'sec.devotion.sub': 'Maombi · Sifa · Biblia',
      'sec.branch': 'Tafuta Kanisa',
      'sec.branch.sub': 'Tafuta Beloved Church iliyo karibu nawe',
      'sec.links': 'Viungo',
      'sec.links.sub': 'Tovuti nyingine za kutembelea',
      'sec.truth': 'Chumba cha Ukweli',
      'sec.truth.sub': 'Kwa wale walio na masikio ya kusikia',
      'sec.about': 'EWJ ni nini?',
      'sec.about.body': 'Kila Siku na Yesu (Everyday with Jesus) inakusanya maombi, sifa, usomaji wa Biblia na video za mahubiri mahali pamoja kwa maisha yako ya ibada. Isakinishe kwenye simu yako kama programu na ukae karibu na Neno popote ulipo.',

      'healfind.disability': 'Kwa Ulemavu',
      'healfind.condition': 'Kwa Hali',
      'healfind.disease': 'Kwa Ugonjwa',
      'healfind.desc': 'Tazama video za shuhuda za uponyaji zilizopangwa kwa ulemavu, hali na ugonjwa.',

      'common.more': 'Zaidi',
      'common.watchYT': 'Tazama YouTube',
      'common.play': 'Cheza',
      'common.loading': 'Inapakia...',
      'common.empty': 'Hakuna kitu bado',
      'common.noNotice': 'Hakuna matangazo',
      'common.readMore': 'Soma zaidi',
      'common.share': 'Shiriki',
      'common.copied': 'Kiungo kimenakiliwa',
      'common.open': 'Fungua',
      'common.playlist': 'Orodha ya YouTube',

      'branch.search': 'Tafuta kwa mji au jina la kanisa',
      'branch.call': 'Piga simu',
      'branch.map': 'Ramani',
      'branch.none': 'Hakuna matokeo',
      'branch.count': 'Makanisa {n}',

      'install.title': 'Sakinisha kama Programu',
      'install.android': 'Android: menyu ya Chrome (⋮) → "Ongeza kwenye skrini ya kwanza"',
      'install.ios': 'iPhone: Shiriki kwenye Safari (□↑) → "Ongeza kwenye Skrini ya Nyumbani"',
      'install.button': 'Sakinisha sasa',

      'support.coupang': 'Saidia Afrika kwa kununua kupitia Coupang',

      'footer.desc': 'Maombi, sifa, Biblia na mahubiri kwa maisha yako ya ibada ya kila siku — mahali pamoja.',
      'footer.links': 'Tovuti Zinazohusiana',
      'footer.contact': 'Mawasiliano',
      'footer.admin': 'Msimamizi',
      'footer.copy': '© Everyday with Jesus · everydaywjesus.com'
    }
  };

  var SUPPORTED = LANGS.map(function (l) { return l.code; });

  /* 'zh-TW', 'en_US', 'pt-BR' … → 'zh', 'en', 'pt' */
  function normalize(tag) {
    if (!tag) return null;
    var base = String(tag).toLowerCase().replace('_', '-').split('-')[0];
    return SUPPORTED.indexOf(base) >= 0 ? base : null;
  }

  /* 컴퓨터(브라우저) 설정 언어에서 지원하는 첫 언어를 찾는다 */
  function detectSystemLang() {
    var list = [];
    if (navigator.languages && navigator.languages.length) list = list.concat(navigator.languages);
    if (navigator.language) list.push(navigator.language);
    if (navigator.userLanguage) list.push(navigator.userLanguage);
    for (var i = 0; i < list.length; i++) {
      var hit = normalize(list[i]);
      if (hit) return hit;
    }
    return FALLBACK;
  }

  function readStored() {
    try { return normalize(localStorage.getItem(STORE_KEY)); } catch (e) { return null; }
  }

  function readQuery() {
    try { return normalize(new URLSearchParams(location.search).get('lang')); } catch (e) { return null; }
  }

  var current = readQuery() || readStored() || detectSystemLang();

  function t(key, vars) {
    var s = (DICT[current] && DICT[current][key]) || DICT[FALLBACK][key] || DICT.ko[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.replace('{' + k + '}', vars[k]); });
    return s;
  }

  /* data-i18n / data-i18n-placeholder / data-i18n-aria / data-i18n-title 모두 교체 */
  function apply(root) {
    root = root || document;
    root.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    root.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder'))); });
    root.querySelectorAll('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    root.querySelectorAll('[data-i18n-title]').forEach(function (el) { el.setAttribute('title', t(el.getAttribute('data-i18n-title'))); });

    document.documentElement.lang = current;
    document.title = t('meta.title');
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', t('meta.desc'));
    document.body && document.body.setAttribute('data-lang', current);
  }

  var listeners = [];

  /* lang === null 이면 수동 선택을 지우고 컴퓨터 설정으로 되돌린다 */
  function setLang(lang) {
    if (lang === null) {
      try { localStorage.removeItem(STORE_KEY); } catch (e) {}
      current = detectSystemLang();
    } else {
      var n = normalize(lang);
      if (!n) return;
      current = n;
      try { localStorage.setItem(STORE_KEY, n); } catch (e) {}
    }
    // 주소에 ?lang= 이 남아 있으면 다음 새로고침 때 선택이 무시되므로 정리
    try {
      var u = new URL(location.href);
      if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); history.replaceState(null, '', u.toString()); }
    } catch (e) {}
    apply();
    listeners.forEach(function (fn) { try { fn(current); } catch (e) {} });
  }

  /* 사용자가 OS 언어를 바꾸면(수동 선택이 없을 때만) 즉시 따라간다 */
  window.addEventListener('languagechange', function () {
    if (!readStored() && !readQuery()) setLang(null);
  });

  window.EWJ_I18N = {
    LANGS: LANGS,
    t: t,
    apply: apply,
    setLang: setLang,
    get lang() { return current; },
    get isManual() { return !!readStored(); },
    systemLang: detectSystemLang,
    onChange: function (fn) { listeners.push(fn); }
  };

  // <html lang> 을 최대한 빨리 맞춰 깜빡임을 줄인다
  document.documentElement.lang = current;

  // app.js 를 못 받아도 메뉴·문구는 번역되도록 스스로 한 번 적용한다
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { apply(); });
  else apply();
})();
