import { BRAND, NAVIGATION } from '../data/brand.js';

export function Footer({ onNavigate }) {
  const navItems = [...NAVIGATION.links, NAVIGATION.cta];

  return (
    <footer className="border-t border-[#D8D2C7]/15 bg-[#141514] text-[#F4F1EA]">
      <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid gap-12 border-b border-[#D8D2C7]/15 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="space-y-3 lg:col-span-5">
            <p className="font-display text-2xl font-light tracking-[0.22em] text-[#F4F1EA]">
              {BRAND.projectName}
            </p>
            <p className="tech-label text-[#B8B2A8]">
              {BRAND.developer} · {BRAND.location}
            </p>
            <p className="text-sm text-[#B8B2A8]">
              {BRAND.concept} · {BRAND.estateSize}
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-8 gap-y-3 lg:col-span-7 lg:justify-end"
          >
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(event) => {
                  if (onNavigate) {
                    event.preventDefault();
                    onNavigate(item.id);
                  }
                }}
                className="tech-label inline-flex min-h-[44px] items-center border-b border-transparent text-[#F4F1EA]/85 transition-colors duration-300 hover:border-[#9A7B56] hover:text-[#F4F1EA]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b border-[#D8D2C7]/15 py-6">
          {BRAND.trustMicroFooter.map((item) => (
            <span
              key={item}
              className="tech-label border-b border-[#9A7B56]/40 pb-1 text-[#F4F1EA]/90"
            >
              {item}
            </span>
          ))}
        </div>

        <div className="mt-8 grid gap-6 text-xs leading-relaxed text-[#B8B2A8] md:grid-cols-12">
          <p className="md:col-span-8">{BRAND.conceptDisclosure}</p>
          <p className="md:col-span-4 md:text-right">{BRAND.photographyDisclosure}</p>
        </div>
      </div>
    </footer>
  );
}
