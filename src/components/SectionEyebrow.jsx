export function SectionEyebrow({ children, dark = false, className = '' }) {
  return (
    <p
      className={`tech-label ${
        dark ? 'text-[#B8B2A8]' : 'text-[#6B665E]'
      } ${className}`}
    >
      {children}
    </p>
  );
}
