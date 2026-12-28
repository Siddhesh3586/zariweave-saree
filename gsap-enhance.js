/* ZariWeave GSAP layer — arch-rise personality: panels rise like a drape being lifted.
   No-op if CDN fails or reduced motion; never hides content. */
(function () {
  if (!window.gsap || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(window.ScrollTrigger || {});
  gsap.from(".arch", { y: 70, opacity: 0, duration: 1, ease: "back.out(1.4)", stagger: 0.09, clearProps: "transform,opacity" });
  gsap.from(".hero-copy > *", { y: 26, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.09, clearProps: "all" });
  document.querySelectorAll("[data-count]").forEach(el => {
    const end = +el.dataset.count, obj = { v: 0 };
    gsap.to(obj, { v: end, duration: 1.4, ease: "power2.out",
      onUpdate: () => { el.textContent = Math.round(obj.v); } });
  });
  if (window.ScrollTrigger) {
    gsap.utils.toArray(".reveal").forEach(el => {
      gsap.from(el, { y: 36, opacity: 0, duration: 0.85, ease: "power3.out", clearProps: "all",
        scrollTrigger: { trigger: el, start: "top 88%" } });
    });
    gsap.to("#drapeSvg", { y: -10, rotate: 0.6, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1,
      scrollTrigger: { trigger: "#customizer", start: "top bottom", end: "bottom top", toggleActions: "play pause resume pause" } });
  }
})();
