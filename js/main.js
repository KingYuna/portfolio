/* ==========================================================================
   main.js — UI 인터랙션

   [담당 범위]
   - 헤더 상태(스크롤 감지, 숨김/노출)
   - 모바일 내비게이션
   - Hero 그리드 커서 추적 (시그니처 인터랙션)
   - 커스텀 커서 & 마그네틱 버튼
   - 프로젝트 상세 모달
   * 스크롤 기반 애니메이션은 animation.js 에서 담당
   ========================================================================== */

"use strict";

/* --------------------------------------------------------------------------
   0. 환경 판별
   -------------------------------------------------------------------------- */
const hasPointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* --------------------------------------------------------------------------
   1. Header — 스크롤 시 배경 처리 + 아래로 스크롤 시 숨김
   -------------------------------------------------------------------------- */
const initHeader = () => {
  const header = document.getElementById("header");
  if (!header) return;

  let lastY = window.scrollY;
  let ticking = false;

  const update = () => {
    const y = window.scrollY;

    header.classList.toggle("is-scrolled", y > 10);

    // 80px 이상 스크롤 후, 아래로 이동 중일 때만 숨김
    if (y > 80 && y > lastY) {
      header.classList.add("is-hidden");
    } else {
      header.classList.remove("is-hidden");
    }

    lastY = y;
    ticking = false;
  };

  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
};

/* --------------------------------------------------------------------------
   2. Theme Toggle
   -------------------------------------------------------------------------- */
const initThemeToggle = () => {
  const themeBtn = document.getElementById("themeBtn");
  if (!themeBtn) return;

  const root = document.documentElement;
  const storageKey = "portfolio-theme";
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    themeBtn.setAttribute("aria-pressed", String(isDark));
    themeBtn.setAttribute("aria-label", isDark ? "화이트 모드로 변경" : "다크 모드로 변경");
    themeBtn.querySelector("span").textContent = isDark ? "☾" : "☀";
    localStorage.setItem(storageKey, theme);
  };

  const savedTheme = localStorage.getItem(storageKey);
  applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

  themeBtn.addEventListener("click", () => {
    const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
  });
};

/* --------------------------------------------------------------------------
   3. Language Toggle
   -------------------------------------------------------------------------- */
const initLanguageToggle = () => {
  const langButtons = document.querySelectorAll(".header__lang-btn");
  const i18nTargets = document.querySelectorAll("[data-i18n], [data-i18n-html]");
  if (!langButtons.length || !i18nTargets.length) return;

  const translations = {
    ko: {
      "nav.about": "About",
      "nav.career": "Career",
      "nav.projects": "Projects",
      "nav.skills": "Skills",
      "nav.strengths": "Strengths",
      "nav.contact": "Contact",
      "hero.eyebrow1": "UI/UX PUBLISHER",
      "hero.eyebrow2": "FINANCE · 5+ YEARS",
      "hero.titleLine1": "디자인과 코드",
      "hero.titleLine2": "그 사이의 <em>정밀함</em>",
      "hero.desc": "사용자 경험을 고려한 인터페이스를 시맨틱한 마크업과 견고한 구조로 구현합니다.<br />픽셀 그 이상 — 사용자와 동료 모두를 위한 퍼블리싱을 합니다.",
      "hero.yearsLabel": "+ Years",   
      "hero.projectsLabel": "Projects",
      "hero.clientsLabel": "+ SCREENS",
      "about.index": "About",
      "about.title": "정확하게 만들고,<br />맥락을 이해합니다",
      "about.intro1": "사용자 경험을 고려한 인터페이스를 정확하게 구현하고, 유지보수와 협업까지 고려한 구조를 만드는 UI/UX 퍼블리셔입니다.",
      "about.intro2": "5년 이상 다양한 웹·모바일 프로젝트를 수행하며, ​은행·보험 등 금융 SI 프로젝트를 중심으로 방카슈랑스 시스템, ​인터넷뱅킹, ​업무 포털 등 대규모 서비스를 퍼블리싱해 왔습니다.",
      "about.intro3": "WebSquare와 Nexacro 같은 엔터프라이즈 UI 프레임워크는 물론, HTML, CSS, JavaScript 기반의 표준 웹 기술까지 폭넓게 활용하며 레거시 환경과 모던 웹 환경 모두에 유연하게 대응합니다.",
      "about.philosophyLabel": "Work Philosophy",
      "about.philosophyText": "“좋은 퍼블리싱은 디자인을 구현하는 것이 아니라, <br class=\"br-m\" />오래 사용할 수 있는 경험을 만드는 일이라고 믿습니다.”",
      "about.card1Title": "디테일 재현력",
      "about.card1Desc": "디자인 시안을 픽셀 단위까지 구현하며, 인터랙션의 타이밍과 움직임까지 코드로 정확하게 표현합니다.",
      "about.card2Title": "복잡한 서비스 이해",
      "about.card2Desc": "금융 서비스를 비롯한 다양한 업무 시스템의 흐름을 이해하고, 사용자와 개발자 모두를 고려한 화면 구조를 구현합니다.",
      "about.card3Title": "협업 가능한 코드",
      "about.card3Desc": "유지보수를 고려한 구조와 명확한 네이밍, 공통 컴포넌트화를 통해 함께 일하기 좋은 코드를 작성합니다.",
      "projects.index": "Featured Projects",
      "projects.title": "문제를 풀어 온 기록",
      "projects.bancaTitle": "방카슈랑스 통합 시스템",
      "projects.bancaSummary": "180+ 화면 규모의 보험 가입 프로세스, 공통 컴포넌트로 구조화",
      "projects.bankingTitle": "A은행 인터넷뱅킹 리뉴얼",
      "projects.bankingSummary": "레거시 환경 위에서의 반응형 구현과 크로스브라우징",
      "projects.portalTitle": "B생명 업무 포털",
      "projects.portalSummary": "데이터 밀도 높은 대시보드의 정보 위계 설계와 구현",
      "projects.kjmTitle": "광주은행 모바일 방카슈랑스 구축",
      "projects.kjmSummary": "모바일 환경에 최적화된 방카슈랑스 서비스 구축 프로젝트",
      "projects.kbTitle": "KB생명 변액보험(WISE 펀드) 시스템 구축",
      "projects.kbSummary": "변액보험 투자 정보를 차트와 그래프로 제공하는 사용자 화면 구축 프로젝트",
      "skills.index": "Skills",
      "skills.title": "다루는 도구들",
      "skills.groupPublishing": "Publishing",
      "skills.groupFrontend": "Front-End",
      "skills.groupPlanning": "Planning & Tools",
      "strengths.index": "Strengths",
      "strengths.title": "이런 팀원입니다",
      "strengths.item1Title": "금융 서비스 이해도",
      "strengths.item1Desc": "가입·이체·심사 등 금융 프로세스의 화면 흐름을 이해하고, 규제·보안 요구사항 안에서 구현 방법을 찾습니다.",
      "strengths.item2Title": "기획 관점의 퍼블리싱",
      "strengths.item2Desc": "화면을 만들기 전에 “왜 이 화면인가”를 먼저 봅니다. 기획 의도가 흐려지는 지점을 발견하면 먼저 제안합니다.",
      "strengths.item3Title": "견고한 퍼블리싱",
      "strengths.item3Desc": "수백 화면 규모에서도 무너지지 않는 네이밍과 공통화. 어떤 해상도, 어떤 브라우저에서도 동일한 경험을 만듭니다.",
      "strengths.item4Title": "협업 능력",
      "strengths.item4Desc": "기획·디자인·개발 사이의 번역가 역할을 합니다. 각 직군의 언어로 이슈를 설명하고 접점을 만듭니다.",
      "strengths.item5Title": "문제 해결 능력",
      "strengths.item5Desc": "레거시 제약, 일정 압박, 스펙 변경. 문제를 재정의하고 실행 가능한 대안을 빠르게 검증해 답을 찾습니다.",
      "contact.eyebrow": "Contact",
      "contact.title": "함께 일할<br /><em>퍼블리셔</em>를 찾고 계신가요?",
      "contact.cta": "메일 보내기",
      "footer.copy": "© 2026 YUNA. Built with HTML, CSS & Vanilla JS.",
      "footer.email": "Email"
    },
    en: {
      "nav.about": "About",
      "nav.career": "Career",
      "nav.projects": "Projects",
      "nav.skills": "Skills",
      "nav.strengths": "Strengths",
      "nav.contact": "Contact",
      "hero.eyebrow1": "UI/UX PUBLISHER",
      "hero.eyebrow2": "FINANCE · 5+ YEARS",
      "hero.titleLine1": "Between design and code",
      "hero.titleLine2": "the precision of <em>craft</em>",
      "hero.desc": "Building user-centered interfaces with semantic markup and robust structure.<br />Beyond pixels — I build publishing that supports both users and teammates.",
      "hero.yearsLabel": "+ Years",
      "hero.projectsLabel": "Projects",
      "hero.clientsLabel": "＋ SCREENS",
      "about.index": "About",
      "about.title": "Precise execution,<br />grounded in context",
      "about.intro1": "I have spent over 5 years publishing for <strong>financial SI projects</strong> in banking and insurance. From bancassurance systems to internet banking and internal portals, I implement large-scale screens with consistency and build structures that developers can pick up smoothly.",
      "about.intro2": "With experience across enterprise UI frameworks such as Websquare and Nexacro, as well as standard web technologies, I understand both legacy and modern environments deeply.",
      "about.philosophyLabel": "Work Philosophy",
      "about.philosophyText": "“The deliverable of a publisher is not just the screen, but <br class=\"br-m\" />the time of the person who maintains it.”",
      "about.card1Title": "Pixel-Perfect Execution",
      "about.card1Desc": "I care about every detail, from spacing to motion timing, and translate design intent into code faithfully.",
      "about.card2Title": "Financial Domain Understanding",
      "about.card2Desc": "I understand processes such as contracts, e-signatures, and reviews, and review screen flow from a design perspective.",
      "about.card3Title": "Collaborative Code",
      "about.card3Desc": "I write code with clear naming, reusable components, and helpful comments so the next person can read it easily.",
      "projects.index": "Featured Projects",
      "projects.title": "A record of solving real problems",
      "projects.bancaTitle": "Bancassurance Integrated System",
      "projects.bancaSummary": "A structured system for 180+ insurance onboarding screens using shared components",
      "projects.bankingTitle": "Internet Banking Renewal",
      "projects.bankingSummary": "Responsive implementation and cross-browser support in a legacy environment",
      "projects.portalTitle": "Insurance Business Portal",
      "projects.portalSummary": "Information hierarchy and implementation for data-heavy dashboard screens",
      "projects.kbTitle": "KB생명 변액보험(WISE 펀드) 시스템 구축",
      "projects.kbSummary": "변액보험 투자 정보를 차트와 그래프로 제공하는 사용자 화면 구축 프로젝트",
      "skills.index": "Skills",
      "skills.title": "Tools I work with",
      "skills.groupPublishing": "Publishing",
      "skills.groupFrontend": "Front-End",
      "skills.groupPlanning": "Planning & Tools",
      "strengths.index": "Strengths",
      "strengths.title": "What kind of teammate I am",
      "strengths.item1Title": "Financial Service Understanding",
      "strengths.item1Desc": "I understand how screens flow through banking and insurance processes and find implementation paths that fit regulatory and security needs.",
      "strengths.item2Title": "Publishing with a Planning Mindset",
      "strengths.item2Desc": "Before building a screen, I first ask why this screen exists. When the intent gets blurred, I raise it early.",
      "strengths.item3Title": "Robust Publishing",
      "strengths.item3Desc": "I build with naming and componentization that remain stable even at large scale, across devices and browsers.",
      "strengths.item4Title": "Collaboration",
      "strengths.item4Desc": "I act as a bridge between planning, design, and development, explaining issues in each team’s language.",
      "strengths.item5Title": "Problem Solving",
      "strengths.item5Desc": "I reframe legacy constraints, schedule pressure, and changing specs into actionable solutions quickly.",
      "contact.eyebrow": "Contact",
      "contact.title": "Looking for a<br /><em>publisher</em> to work with?",
      "contact.cta": "Send an email",
      "footer.copy": "© 2026 YUNA. Built with HTML, CSS & Vanilla JS.",
      "footer.email": "Email"
    }
  };

  const setLanguage = (lang) => {
    const current = translations[lang] || translations.ko;

    i18nTargets.forEach((target) => {
      const key = target.getAttribute("data-i18n");
      const htmlKey = target.getAttribute("data-i18n-html");
      const text = current[key] || current[htmlKey] || target.textContent;

      if (htmlKey) {
        target.innerHTML = text;
      } else {
        target.textContent = text;
      }
    });

    langButtons.forEach((btn) => {
      const isActive = btn.dataset.lang === lang;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    document.documentElement.setAttribute("data-lang", lang);
    localStorage.setItem("portfolio-lang", lang);
  };

  const savedLang = localStorage.getItem("portfolio-lang") || "ko";
  setLanguage(savedLang);

  langButtons.forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
  });
};

/* --------------------------------------------------------------------------
   4. Mobile Navigation
   -------------------------------------------------------------------------- */
const initMobileNav = () => {
  const btn = document.getElementById("menuBtn");
  const nav = document.getElementById("mobileNav");
  if (!btn || !nav) return;

  const toggle = (open) => {
    nav.classList.toggle("is-open", open);
    nav.setAttribute("aria-hidden", String(!open));
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    document.body.style.overflow = open ? "hidden" : "";
  };

  btn.addEventListener("click", () => {
    toggle(!nav.classList.contains("is-open"));
  });

  // 메뉴 항목 클릭 시 닫기
  nav.querySelectorAll(".mobile-nav__link").forEach((link) => {
    link.addEventListener("click", () => toggle(false));
  });

  // ESC 키로 닫기
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) toggle(false);
  });
};

/* --------------------------------------------------------------------------
   4. Hero Grid — 커서 좌표를 CSS 변수로 전달 (시그니처 인터랙션)
   -------------------------------------------------------------------------- */
const initHeroGrid = () => {
  const hero = document.getElementById("hero");
  const grid = hero?.querySelector(".hero__grid");
  if (!hero || !grid || !hasPointer) return;

  hero.addEventListener("pointermove", (e) => {
    const rect = hero.getBoundingClientRect();
    grid.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    grid.style.setProperty("--my", `${e.clientY - rect.top}px`);
  });
};

/* --------------------------------------------------------------------------
   5. Custom Cursor — 포인터 기기 전용
   -------------------------------------------------------------------------- */
const initCursor = () => {
  const cursor = document.querySelector(".cursor");
  if (!cursor || !hasPointer || prefersReducedMotion) return;

  let targetX = 0, targetY = 0;
  let x = 0, y = 0;
  let visible = false;

  document.addEventListener("pointermove", (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
    if (!visible) {
      cursor.classList.add("is-active");
      visible = true;
    }
  });

  // lerp 기반 부드러운 추적
  const render = () => {
    x += (targetX - x) * 0.18;
    y += (targetY - y) * 0.18;
    cursor.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    requestAnimationFrame(render);
  };
  requestAnimationFrame(render);

  // 인터랙티브 요소 위에서 확대
  const hoverTargets = "a, button, [role='button']";
  document.addEventListener("pointerover", (e) => {
    if (e.target.closest(hoverTargets)) cursor.classList.add("is-hover");
  });
  document.addEventListener("pointerout", (e) => {
    if (e.target.closest(hoverTargets)) cursor.classList.remove("is-hover");
  });
};

/* --------------------------------------------------------------------------
   6. Magnetic Button — 커서 방향으로 살짝 끌려오는 효과
   -------------------------------------------------------------------------- */
const initMagnetic = () => {
  if (!hasPointer || prefersReducedMotion) return;

  document.querySelectorAll(".magnetic").forEach((el) => {
    const strength = 0.35;

    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      el.style.transform = `translate(${dx * strength}px, ${dy * strength}px)`;
    });

    el.addEventListener("pointerleave", () => {
      el.style.transform = "translate(0, 0)";
    });
  });
};

/* --------------------------------------------------------------------------
   7. Top Button — 화면 아래로 내리면 표시, 클릭 시 맨 위로 이동
   -------------------------------------------------------------------------- */
const initTopButton = () => {
  const btn = document.getElementById("topBtn");
  if (!btn) return;

  const toggle = () => {
    btn.classList.toggle("is-visible", window.scrollY > 600);
  };

  toggle();

  window.addEventListener("scroll", () => {
    requestAnimationFrame(toggle);
  }, { passive: true });

  btn.addEventListener("click", () => {
    if (prefersReducedMotion) {
      window.scrollTo(0, 0);
      return;
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  });
};

/* --------------------------------------------------------------------------
   8. Project Modal — 프로젝트 데이터와 상세 다이얼로그
   -------------------------------------------------------------------------- */

const PROJECTS = {
  banca: {
    period: "2023.03 — 2026.07",
    title: "방카슈랑스 통합 시스템 구축",
    role: "메인 퍼블리셔 (화면 설계 검토 포함)",
    contribution: "퍼블리싱 100% / 공통화 주도",
    stack: "Websquare, HTML/CSS, JavaScript",
    image: "./images/project-banca.svg",
    imageAlt: "방카슈랑스 시스템 가입 프로세스 화면 구성",
    problem:
      "은행 창구용 보험 가입 프로세스 약 180개 화면을 6개월 안에 구현해야 했습니다. 상품별로 유사하지만 미묘하게 다른 화면이 반복되어, 화면 단위로 작업하면 일정과 품질 모두 지킬 수 없는 상황이었습니다.",
    solution:
      "작업 전 전체 화면을 분석해 반복 패턴 12종을 추출하고 Websquare 공통 컴포넌트로 표준화했습니다. 컴포넌트별 사용 가이드를 문서화해 후속 투입 인력이 하루 만에 온보딩할 수 있도록 했고, 전자서명·전자서식 화면은 접근성 심사 기준에 맞춰 마크업을 재설계했습니다.",
    result:
      "화면당 평균 작업 시간 40% 단축, 오픈 후 퍼블리싱 관련 결함 최소 수준 유지. 공통 컴포넌트 가이드는 팀 표준 산출물로 채택되었습니다.",
  },
  banking: {
    period: "2021.06 — 2023.02",
    title: "A은행 인터넷뱅킹 리뉴얼",
    role: "퍼블리셔 (메인·조회·이체 영역)",
    contribution: "담당 영역 퍼블리싱 100%",
    stack: "HTML/CSS, jQuery, Nexacro 연동",
    image: "./images/project-banking.svg",
    imageAlt: "인터넷뱅킹 메인과 이체 화면 구성",
    problem:
      "IE11을 포함한 레거시 브라우저 지원이 필수인 환경에서 반응형 리뉴얼을 진행해야 했습니다. 최신 CSS를 그대로 쓸 수 없었고, Nexacro 화면과 웹 화면이 한 서비스 안에 공존해 시각적 일관성이 깨지기 쉬웠습니다.",
    solution:
      "지원 범위를 기준으로 사용 가능한 CSS 스펙을 정리한 내부 기준표를 만들고, 폴백 전략(flex 기반 레이아웃 + 조건부 보정)을 수립했습니다. Nexacro 스킨과 웹 CSS의 색상·타이포 토큰을 맞춘 스타일 매핑 문서를 만들어 두 환경의 간극을 줄였습니다.",
    result:
      "전 해상도·전 브라우저 QA 통과, 리뉴얼 이후 화면 관련 고객 문의 감소. 스타일 매핑 문서는 이후 운영 단계의 기준 문서로 사용되었습니다.",
  },
  portal: {
    period: "2020.01 — 2021.05",
    title: "B생명 업무 포털 · 관리자 시스템",
    role: "퍼블리셔",
    contribution: "대시보드·통계 영역 퍼블리싱 100%",
    stack: "HTML/CSS, jQuery, 차트 라이브러리",
    image: "./images/project-portal.svg",
    imageAlt: "업무 포털 대시보드 화면 구성",
    problem:
      "한 화면에 수십 개의 지표·표·차트가 들어가는 고밀도 대시보드였습니다. 초기 시안 그대로 구현하면 정보 위계가 무너지고, 데이터가 늘어날수록 레이아웃이 깨지는 구조였습니다.",
    solution:
      "디자이너·기획자와 함께 지표의 우선순위를 다시 정리하고, 그리드 기반 카드 레이아웃으로 재구성을 제안했습니다. 표는 고정 열·스크롤 영역을 분리해 데이터량과 무관하게 구조가 유지되도록 구현했습니다.",
    result:
      "제안한 레이아웃이 최종 채택되어 이후 화면 확장 시에도 구조 변경 없이 대응. 신입 시기였지만 '화면을 보는 눈'에 대한 신뢰를 얻은 프로젝트였습니다.",
  },
  pizza: {
    period: "2026 · Side Project",
    title: "OLD ROUTE PIZZA — 브랜드 웹사이트",
    role: "기획 · 디자인 · 퍼블리싱 (1인 프로젝트)",
    contribution: "100%",
    stack: "Vanilla HTML/CSS/JS",
    image: "./images/project-pizza.svg",
    imageAlt: "OLD ROUTE PIZZA 웹사이트 메인 화면",
    problem:
      "실무에서는 엔터프라이즈 프레임워크 비중이 높아, 표준 웹 기술만으로 서비스 수준의 결과물을 만드는 역량을 증명할 별도의 프로젝트가 필요했습니다.",
    solution:
      "콘텐츠 기획 문서 작성부터 시작해 브랜드 톤 정의, 전 페이지 디자인·퍼블리싱, 다크모드 구현, 완성 후 자체 코드 감사(audit)와 버그 수정까지 실무 프로세스 전체를 1인으로 수행했습니다.",
    result:
      "기획 → 구현 → 검수의 전 과정을 보여주는 포트폴리오 대표작. 프레임워크 없이도 유지보수 가능한 구조 설계 역량을 증명했습니다.",
  },
  kjm: {
    period: "2021.11 — 2022.05",
    title: "광주은행 모바일 방카슈랑스 구축",
    role: "퍼블리셔",
    contribution: "100%",
    stack: "HTML/CSS, JAVASCRIPT/JQUERY, 반응형",
    image: "./images/project-kjm.svg",
    imageAlt: "광주은행 모바일 방카슈랑스 구축 화면",
    problem:
      "모바일 환경에서 보험 상품 조회와 가입 절차를 쉽고 직관적으로 이용할 수 있는 UI가 필요했습니다. 다양한 화면 크기에서도 일관된 사용자 경험과 안정적인 서비스 제공이 요구되었습니다.",
    solution:
      "HTML, CSS, JavaScript, jQuery를 활용해 모바일 방카슈랑스 화면을 퍼블리싱하고, 요구사항을 반영한 UI를 구현했습니다. 반응형 환경과 웹 접근성을 고려하여 다양한 디바이스에서 안정적으로 동작하도록 개발했습니다.",
    result:
      "모바일 방카슈랑스 서비스 화면을 성공적으로 구축하고 안정적인 서비스 오픈을 지원했습니다. 사용자 편의성을 높이는 UI를 구현했으며, 운영 및 유지보수 경험을 통해 실무 역량을 강화했습니다.",
  },
  kb: {
    period: "2021.06 — 2021.10",
    title: "KB생명 변액보험(WISE 펀드) 시스템 구축",
    role: "퍼블리셔",
    contribution: "100%",
    stack: "HTML/CSS, JAVASCRIPT/JQUERY, 반응형",
    image: "./images/kb-wise-fund.png",
    imageAlt: "KB생명 변액보험(WISE 펀드) 시스템 구축 화면",
    problem:
      "변액보험(WISE 펀드)의 투자 현황과 수익률 정보를 사용자가 한눈에 이해할 수 있도록 시각화된 화면이 필요했습니다. 다양한 차트와 그래프를 활용하면서도 일관된 UI와 안정적인 화면 구성이 요구되었습니다.",
    solution:
      "HTML, CSS, JavaScript를 활용하여 차트 및 그래프 화면을 퍼블리싱하고, 공통 스타일과 UI 컴포넌트를 적용해 일관된 사용자 경험을 구현했습니다. 다양한 해상도와 브라우저 환경에서도 안정적으로 동작하도록 화면을 개발했습니다.",
    result:
      "변액보험 투자 정보를 직관적으로 확인할 수 있는 차트 기반 화면을 구축하여 서비스 오픈을 지원했습니다. 사용자 친화적인 UI를 구현하고, 유지보수가 용이한 화면 구조를 적용해 안정적인 서비스 운영에 기여했습니다.",
  },
};

const initProjectModal = () => {
  const modal = document.getElementById("projectModal");
  const closeBtn = document.getElementById("modalClose");
  if (!modal || !closeBtn) return;

  const fields = {
    period: document.getElementById("modalPeriod"),
    title: document.getElementById("modalTitle"),
    role: document.getElementById("modalRole"),
    contribution: document.getElementById("modalContribution"),
    stack: document.getElementById("modalStack"),
    image: document.getElementById("modalImage"),
    problem: document.getElementById("modalProblem"),
    solution: document.getElementById("modalSolution"),
    result: document.getElementById("modalResult"),
  };

  const open = (key) => {
    const data = PROJECTS[key];
    if (!data) return;

    fields.period.textContent = data.period;
    fields.title.textContent = data.title;
    fields.role.textContent = data.role;
    fields.contribution.textContent = data.contribution;
    fields.stack.textContent = data.stack;
    fields.image.src = data.image;
    fields.image.alt = data.imageAlt;
    fields.problem.textContent = data.problem;
    fields.solution.textContent = data.solution;
    fields.result.textContent = data.result;

    modal.showModal();
    document.body.style.overflow = "hidden";
    modal.querySelector(".project-modal__inner").scrollTop = 0;
  };

  const close = () => {
    modal.close();
    document.body.style.overflow = "";
  };

  document.querySelectorAll(".project-card").forEach((card) => {
    card.querySelector(".project-card__btn")
        .addEventListener("click", () => open(card.dataset.project));
  });

  closeBtn.addEventListener("click", close);

  // 백드롭 클릭 시 닫기 (dialog 내부 클릭과 구분)
  modal.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });

  // dialog 기본 ESC 동작 후 스크롤 복원
  modal.addEventListener("close", () => {
    document.body.style.overflow = "";
  });
};

/* --------------------------------------------------------------------------
   Init
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  initHeader();
  initThemeToggle();
  initLanguageToggle();
  initMobileNav();
  initHeroGrid();
  initCursor();
  initMagnetic();
  initTopButton();
  initProjectModal();
});
