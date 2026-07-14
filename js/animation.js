/* ==========================================================================
   animation.js — 스크롤 기반 애니메이션

   [담당 범위]
   - 스크롤 진행 바
   - 요소 등장(Reveal) — IntersectionObserver
   - 카운터 애니메이션 (Hero 지표)
   - GNB 현재 섹션 하이라이트
   * 클릭·호버 등 즉시 인터랙션은 main.js 에서 담당
   ========================================================================== */

"use strict";

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* --------------------------------------------------------------------------
   1. Scroll Progress Bar
   -------------------------------------------------------------------------- */
const initScrollProgress = () => {
  const bar = document.querySelector(".scroll-progress__bar");
  if (!bar) return;

  let ticking = false;

  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    bar.style.transform = `scaleX(${ratio})`;
    ticking = false;
  };

  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  update();
};

/* --------------------------------------------------------------------------
   2. Reveal on Scroll — .reveal 요소가 뷰포트 진입 시 .is-visible 부여
   -------------------------------------------------------------------------- */
const initReveal = () => {
  const targets = document.querySelectorAll(".reveal, .skills__group");
  if (!targets.length) return;

  // 모션 최소화 환경: 즉시 표시
  if (REDUCED_MOTION) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target); // 1회 실행 후 해제 (성능)
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );

  targets.forEach((el) => observer.observe(el));
};

/* --------------------------------------------------------------------------
   3. Counter — data-count 숫자까지 이징 카운트업
   -------------------------------------------------------------------------- */
const initCounters = () => {
  const counters = document.querySelectorAll(".counter");
  if (!counters.length) return;

  const animate = (el) => {
    const target = Number(el.dataset.count) || 0;

    if (REDUCED_MOTION) {
      el.textContent = target;
      return;
    }

    const duration = 1400;
    const start = performance.now();
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * easeOut(progress));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );

  counters.forEach((el) => observer.observe(el));
};

/* --------------------------------------------------------------------------
   4. GNB Active Section — 현재 보고 있는 섹션의 메뉴 하이라이트
   -------------------------------------------------------------------------- */
const initActiveSection = () => {
  const links = document.querySelectorAll(".gnb__link:not(.gnb__link--cta)");
  if (!links.length) return;

  const sections = [...links]
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          link.classList.toggle(
            "is-current",
            link.getAttribute("href") === `#${entry.target.id}`
          );
        });
      });
    },
    // 뷰포트 중앙 부근에 걸린 섹션을 현재 섹션으로 판정
    { rootMargin: "-40% 0px -55% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
};

/* --------------------------------------------------------------------------
   Init
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  initScrollProgress();
  initReveal();
  initCounters();
  initActiveSection();
});
