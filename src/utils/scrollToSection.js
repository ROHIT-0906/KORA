export function scrollToSection(sectionId, lenisInstance, { prefersReducedMotion = false } = {}) {
  if (typeof document === 'undefined') return;
  const target = document.getElementById(sectionId);
  if (!target) return;

  if (lenisInstance && !prefersReducedMotion) {
    lenisInstance.scrollTo(target, {
      offset: -64,
      duration: 1.15,
    });
    return;
  }

  target.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
}
