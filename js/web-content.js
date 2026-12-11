/* ──────────────────────────────────────────────────────────────
 * 홈페이지(웹) 전용 콘텐츠 목록
 *
 * 매매주 앱과 분리되어 있습니다. 앱 관리자 모드에서 바꿔도 홈페이지에는 반영되지 않고,
 * 이 파일을 고쳐야 바뀝니다. (공지만 앱과 공유 — 앱 DB 에서 읽음)
 *  - 설교·치유·말씀 쇼츠는 js/youtube.js (tools/sync_youtube.py 가 자동 생성)
 *  - title/sub 는 한국어 원문, 다른 언어는 js/content-i18n.js 번역표로 바뀜
 *  - 처음 내용은 2026-12-11 앱 데이터를 그대로 옮긴 것
 * ────────────────────────────────────────────────────────────── */
window.EWJ_WEB_CONTENT = {
  books: [
    {"title": "천국 열쇠를 받은 베드로가 보여준 신앙생활의 로드맵!", "url": "https://www.youtube.com/playlist?list=PLNFQy-3DVkT-Q6dWy6kUXmTd0XVwMx8vW"},
    {"title": "죽기 전에 꼭 알아야 할 세 가지!", "sub": "26.01.04~26.02.24", "url": "https://www.youtube.com/playlist?list=PLNFQy-3DVkT_utHxmT8WoAfaPShm7Jeby"},
    {"title": "40년 만에 완성된 인생설교 그리스도의 율법", "sub": "25.07.20~25.09.28", "url": "https://www.youtube.com/playlist?list=PLNFQy-3DVkT99laV2LrhfCpj9cNquRX0f"},
    {"title": "위험한 신앙과 안전한 신앙!", "sub": "25.03.16~25.03.30", "url": "https://www.youtube.com/playlist?list=PLNFQy-3DVkT9JLZv4KjqgqyaxVKVmWB9z"},
    {"title": "천국에 가야 풀릴 줄 알았던 삼위일체의 신비!", "sub": "25.01.05~25.07.06", "url": "https://www.youtube.com/playlist?list=PLNFQy-3DVkT-B5u6sv0ZrrMUgqRuMQDuL"},
    {"title": "원 샷~ 올 킬!", "sub": "24.11.10~24.12.29", "url": "https://www.youtube.com/playlist?list=PLNFQy-3DVkT8FdwTL07kaKCtZpUU0G44y"},
    {"title": "죄를 이기는 비결: 하늘에서 내려온 동아줄!", "sub": "24.10.06~24.09.08", "url": "https://www.youtube.com/playlist?list=PLNFQy-3DVkT8O_aDmzV7ioRkiWxCHiWci"},
    {"title": "성령이 일으켜 주시는 달콤한 소원!", "sub": "25.12.21", "url": "https://www.youtube.com/playlist?list=PL6wak1b9aRF-AwROPG98yYUy8gwVTMa9a"}
  ],
  prayer: [
    {"title": "특별기도회 (2026년)", "url": "https://www.youtube.com/playlist?list=PLNFQy-3DVkT8sUv90QvTTBa19ofwQYFvd"},
    {"title": "매일기도", "sub": "기도가 힘들때 듣는 기도", "url": "https://www.youtube.com/playlist?list=PLNFQy-3DVkT-CsYiuJi_roaTSGO6ds4y1", "icon": "🙏"},
    {"title": "기도할때 듣는 찬양", "url": "https://youtube.com/playlist?list=PLkwxjHscKmIlCRcXpqmussbtEIbYDNaiL", "icon": "🎵"}
  ],
  praise: [
    {"title": "주일 찬양", "sub": "주일찬양 모음", "url": "https://www.youtube.com/playlist?list=PLs-cSqzK9QvUCVWP5B8o4kX62Ze6YhAYx", "icon": "🎶"},
    {"title": "빠른찬양", "sub": "신나계 찬양을 하고싶을 때", "url": "http://youtube.com/playlist?list=PLs-cSqzK9QvXVAkO7aUlYQ5wISymVjuwl"},
    {"title": "느린찬양", "sub": "잔잔히 임제에 들어가고 싶을 때", "url": "https://www.youtube.com/playlist?list=PLs-cSqzK9QvXl9JF1tLADeOA83ZzK-SM9"},
    {"title": "경음악으로 만나는 찬양", "url": "https://www.youtube.com/playlist?list=PLhBqzadR_1nFkdYbKYqmxcM10QOgwhoFL"},
    {"title": "말씀으로 부르는 노래", "sub": "살아내는법", "url": "https://www.youtube.com/playlist?list=PLVUltJkmqqYo", "icon": "🎵"},
    {"title": "CCM 플레이리스트", "sub": "살아내는법", "url": "https://www.youtube.com/playlist?list=PLD2JxbjtZ8ro", "icon": "🎵"},
    {"title": "CCM 플레이리스트 (MR)", "sub": "살아내는법 · 반주(MR)", "url": "https://www.youtube.com/playlist?list=PLe1maMVftBrw", "icon": "🎹"}
  ],
  bible: [
    {"title": "영상으로 보는 드라마바이블(구약)", "sub": "YouTube 재생목록", "url": "https://youtube.com/playlist?list=PLkwxjHscKmIlrRNkDvp1Yj2vWH4SEpUyO&si=IRTP3aXMHLtNQ1SB", "icon": "📖"},
    {"title": "영상으로 보는 드라마바이블(신약)", "sub": "YouTube 재생목록", "url": "https://youtube.com/playlist?list=PLkwxjHscKmIlWy8N59dtWS8WGY-xj_YX9&si=CqBkhUgChiN6vWhr", "icon": "📖"},
    {"title": "NIV Audio Bible (구약)", "sub": "영어로 성경일기", "url": "https://www.youtube.com/playlist?list=PLlUiL8t5_mQiFParVRfjzPSFAEXcn_L7J"},
    {"title": "NIV Audio Bible - (신약)", "sub": "영어로 성경읽기", "url": "https://www.youtube.com/playlist?list=PLlUiL8t5_mQj0YntvZtvtppAdvX1SNiVO"},
    {"title": "슈퍼북", "sub": "아이들을 위한 애니메이션 성경", "url": "https://www.youtube.com/playlist?list=PLrTh5VwQP2S7f61s-kjgPXlWP6CWG_k9s"}
  ],
  links: [
    {"title": "사랑하는교회 홈페이지", "sub": "www.belovedc.com", "url": "https://www.belovedc.com"},
    {"title": "사랑하는교회 다음카페", "sub": "cafe.daum.net/Bigchurch", "url": "https://cafe.daum.net/Bigchurch"},
    {"title": "사랑하는교회 유튜브", "sub": "사랑하는교회 공식 유튜브채널", "url": "https://www.youtube.com/@belovedch"},
    {"title": "살아내는법(설교 에니메이션)", "url": "https://youtube.com/channel/UCHiEXP1cZQ2q-vBqkPx-QAA?si=R3zxLxLcUmbWtaGJ"},
    {"title": "인스타그램", "url": "https://www.instagram.com/belovedchurch_official?igsh=dXZraWxsM2Vuanlz"},
    {"title": "천국의 도서관", "url": "https://m.gfcbook.com/"},
    {"title": "사랑하는교회 유초등부", "url": "https://m.youtube.com/@gfcchild"},
    {"title": "MP3 자료실", "sub": "설교를 MP3로 다운받을 수 있는 사이트입니다.", "url": "https://holyvirus1225.wixsite.com/belovedc"},
    {"title": "사랑하는 교회 블로그", "url": "https://m.blog.naver.com/belovedc"}
  ]
};
