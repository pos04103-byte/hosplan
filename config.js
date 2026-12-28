// 여기만 고치면 사이트에 반영됩니다. 비워 둔 항목은 화면에 나오지 않습니다.
window.SITE = {
  look: "a",     // 첫 화면 조립 방식. "a" 곧게 끼우기, "b" 층층이 쌓기
  name: "이시형",  // 이름
  nameEn: "LeeSiHyeong", // 영문 이름
  role: "의료시설 건축 설계와 설계 자동화", // 하시는 일 한 줄
  email: "pos04103@gmail.com", // 공개해도 되는 메일
  link: "",      // 포트폴리오 PDF나 다른 사이트 주소
  program: "images/demo_poster.jpg",   // 새로 디자인한 프로그램 화면. 예: "images/program_new.jpg"
  video: "images/demo.mp4",     // 프로그램 실행 녹화. 예: "images/demo.mp4"
  chapters: [],  // 영상에서 다섯 단계(입력, 조닝, 조립, 검사, 도면)가 시작되는 초. 예: [0, 5, 10, 18, 24]
  screens: [],   // 실제 프로그램 화면 세 장. 예: { title: "조건 입력", text: "설명", image: "images/screen1.jpg" }
  mock: false,    // 영상과 화면이 준비되기 전에 '화면 예시'를 보여 준다. false면 숨긴다
  cases: [],     // 실제 실행 사례. 예: { title: "200병상 병동", text: "조건과 결과 설명", image: "images/case1.jpg" }
  projects: []   // 예: { title: "작품 이름", text: "한두 문장 설명", image: "images/work1.jpg" }
};
