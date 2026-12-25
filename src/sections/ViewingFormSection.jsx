import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BRAND, INQUIRY_SECTION_DATA } from '../data/brand.js';
import { RESIDENCES } from '../data/residences.js';
import { MOTION_EASE_CSS } from '../motion/tokens.js';
import {
  buildWhatsAppDispatch,
  parseWhatsAppRecipient,
  validateInquiryForm,
} from '../utils/inquiry.js';
import { SectionEyebrow } from '../components/SectionEyebrow.jsx';
import { SplitHeadline } from '../components/SplitHeadline.jsx';

/**
 * Section 6: Confidential Property Dossier & Private Viewing Inquiry (#private-viewing).
 * Integrates selected residence handoff from Section 3, local validation, concept disclosures,
 * and strict import.meta.env.VITE_WHATSAPP_NUMBER guarded dispatch.
 */
export function ViewingFormSection({
  selectedResidenceId = RESIDENCES[0].id,
  onSelectResidenceId,
  whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER,
}) {
  const prefersReducedMotion = useReducedMotion();

  const selectedResidence =
    RESIDENCES.find((item) => item.id === selectedResidenceId) ?? RESIDENCES[0];

  const [fullName, setFullName] = useState('');
  const [horizon, setHorizon] = useState('');
  const [nextStep, setNextStep] = useState('');
  const [mobile, setMobile] = useState('');
  const [errors, setErrors] = useState({});
  const [statusFeedback, setStatusFeedback] = useState(null);

  const recipientStatus = parseWhatsAppRecipient(whatsappNumber);

  const formValues = {
    fullName,
    residence: selectedResidence.formOption,
    horizon,
    nextStep,
    mobile,
  };

  const feedbackTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.28, ease: MOTION_EASE_CSS };

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (statusFeedback) {
      setStatusFeedback(null);
    }
  };

  const handleResidenceChange = (event) => {
    const chosenOption = event.target.value;
    const match = RESIDENCES.find((item) => item.formOption === chosenOption);
    if (match) {
      onSelectResidenceId?.(match.id);
    }
    clearFieldError('residence');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validation = validateInquiryForm(formValues);

    if (!validation.isValid) {
      setErrors(validation.errors);
      setStatusFeedback(null);
      return;
    }

    setErrors({});
    const dispatch = buildWhatsAppDispatch(formValues, whatsappNumber);

    if (!dispatch.isConfigured || !dispatch.url) {
      setStatusFeedback({
        type: 'demo-validated',
        text: 'Dossier inquiry validated cleanly. Live WhatsApp handoff is disabled because no recipient number is configured for this demonstration.',
      });
      return;
    }

    if (typeof window !== 'undefined') {
      window.open(dispatch.url, '_blank', 'noopener,noreferrer');
    }

    setStatusFeedback({
      type: 'handoff',
      text: `Confidential dossier prepared for ${selectedResidence.name}. Complete sending manually in the opened WhatsApp window.`,
    });
  };

  return (
    <section
      id="private-viewing"
      aria-labelledby="viewing-heading"
      className="border-t border-[#D8D2C7] bg-[#F4F1EA] py-20 text-[#1A1B1A] sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-start lg:gap-16 xl:gap-24">
          {/* Left Column — Editorial Confidential Dossier Framing */}
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-b border-[#D8D2C7] pb-4">
              <SectionEyebrow className="whitespace-nowrap">{INQUIRY_SECTION_DATA.eyebrow}</SectionEyebrow>
              <span className="tech-label whitespace-nowrap text-[#6B665E]">{BRAND.location}</span>
            </div>

            <SplitHeadline
              as="h2"
              id="viewing-heading"
              lines={[
                'Schedule a Private Site Visit',
                'or Request the Confidential Dossier.',
              ]}
              autoReveal={true}
              className="mt-8 font-display text-[clamp(2.2rem,3.6vw,3.35rem)] font-light leading-[1.06] tracking-[-0.025em] text-[#1A1B1A]"
            />

            <p className="editorial-body mt-6 max-w-[42ch] text-[#1A1B1A]/85">
              {INQUIRY_SECTION_DATA.subCopy}
            </p>

            {/* Synchronized Selected Residence Summary */}
            <div className="mt-10 border-t border-[#D8D2C7] pt-6">
              <p className="tech-label text-[#6B665E]">Dossier Selection</p>
              <motion.div
                key={selectedResidence.id}
                initial={prefersReducedMotion ? false : { opacity: 0.45, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={feedbackTransition}
                className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2"
              >
                <p
                  data-testid="viewing-selected-summary"
                  className="font-display text-2xl font-light text-[#1A1B1A]"
                >
                  {selectedResidence.name}
                </p>
                <span className="font-mono text-xs tracking-[0.14em] text-[#6B665E] uppercase">
                  {selectedResidence.configuration} · {selectedResidence.indicativePrice}
                </span>
              </motion.div>
            </div>

            {/* Concept Project & Legal Disclosures */}
            <div className="mt-8 space-y-4 border-t border-[#D8D2C7] pt-6 text-xs leading-relaxed text-[#6B665E]">
              <p className="tech-label text-[#6B665E]">
                {BRAND.trustMicroFooter[0]} · {BRAND.trustMicroFooter[1]}
              </p>
              <p>{BRAND.conceptDisclosure}</p>
            </div>
          </div>

          {/* Right Column — Bottom-Border Confidential Dossier Form */}
          <div className="border-t border-[#D8D2C7] pt-9 lg:col-span-7 lg:pt-8">
            <form
              noValidate
              onSubmit={handleSubmit}
              aria-labelledby="viewing-heading"
              className="space-y-8"
            >
              {/* Field 01 — Full Name */}
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor="dossier-full-name" className="text-sm font-medium text-[#1A1B1A]">
                    <span className="tech-label mr-3 text-[#6B665E]">01</span>
                    Full Name
                  </label>
                  <span className="tech-label text-[#6B665E]">Required</span>
                </div>
                <input
                  id="dossier-full-name"
                  name="fullName"
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(event) => {
                    setFullName(event.target.value);
                    clearFieldError('fullName');
                  }}
                  placeholder="Enter your full name"
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'dossier-full-name-error' : undefined}
                  className="mt-2 min-h-[48px] w-full rounded-none border-0 border-b border-[#D8D2C7] bg-transparent px-0 py-3 text-[0.95rem] text-[#1A1B1A] placeholder:text-[#6B665E]/70 transition-colors duration-300 focus:border-[#9A7B56] focus:outline-none"
                />
                <AnimatePresence>
                  {errors.fullName && (
                    <motion.p
                      id="dossier-full-name-error"
                      role="alert"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                      transition={feedbackTransition}
                      className="mt-2 text-xs text-[#8A3B2B]"
                    >
                      {errors.fullName}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Fields 02 & 03 — Residence Interest & Acquisition Horizon */}
              <div className="grid gap-8 sm:grid-cols-2">
                <div>
                  <label htmlFor="dossier-residence" className="block text-sm font-medium text-[#1A1B1A]">
                    <span className="tech-label mr-3 text-[#6B665E]">02</span>
                    Residence Interest
                  </label>
                  <div className="relative mt-2">
                    <select
                      id="dossier-residence"
                      name="residence"
                      required
                      value={selectedResidence.formOption}
                      onChange={handleResidenceChange}
                      aria-invalid={Boolean(errors.residence)}
                      aria-describedby={errors.residence ? 'dossier-residence-error' : undefined}
                      className="min-h-[48px] w-full cursor-pointer appearance-none rounded-none border-0 border-b border-[#D8D2C7] bg-transparent py-3 pr-8 pl-0 text-[0.95rem] text-[#1A1B1A] transition-colors duration-300 focus:border-[#9A7B56] focus:outline-none"
                    >
                      {RESIDENCES.map((villa) => (
                        <option key={villa.id} value={villa.formOption} className="bg-[#F4F1EA]">
                          {villa.formOption}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={15}
                      strokeWidth={1.35}
                      aria-hidden="true"
                      className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-[#6B665E]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="dossier-horizon" className="block text-sm font-medium text-[#1A1B1A]">
                    <span className="tech-label mr-3 text-[#6B665E]">03</span>
                    Acquisition Horizon
                  </label>
                  <div className="relative mt-2">
                    <select
                      id="dossier-horizon"
                      name="horizon"
                      required
                      value={horizon}
                      onChange={(event) => {
                        setHorizon(event.target.value);
                        clearFieldError('horizon');
                      }}
                      aria-invalid={Boolean(errors.horizon)}
                      aria-describedby={errors.horizon ? 'dossier-horizon-error' : undefined}
                      className={`min-h-[48px] w-full cursor-pointer appearance-none rounded-none border-0 border-b border-[#D8D2C7] bg-transparent py-3 pr-8 pl-0 text-[0.95rem] transition-colors duration-300 focus:border-[#9A7B56] focus:outline-none ${
                        horizon ? 'text-[#1A1B1A]' : 'text-[#6B665E]'
                      }`}
                    >
                      <option value="" disabled className="bg-[#F4F1EA]">
                        Select acquisition timeline
                      </option>
                      {INQUIRY_SECTION_DATA.horizons.map((opt) => (
                        <option key={opt} value={opt} className="bg-[#F4F1EA] text-[#1A1B1A]">
                          {opt}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={15}
                      strokeWidth={1.35}
                      aria-hidden="true"
                      className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-[#6B665E]"
                    />
                  </div>
                  <AnimatePresence>
                    {errors.horizon && (
                      <motion.p
                        id="dossier-horizon-error"
                        role="alert"
                        initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                        transition={feedbackTransition}
                        className="mt-2 text-xs text-[#8A3B2B]"
                      >
                        {errors.horizon}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Field 04 — Preferred Next Step */}
              <div>
                <label htmlFor="dossier-next-step" className="block text-sm font-medium text-[#1A1B1A]">
                  <span className="tech-label mr-3 text-[#6B665E]">04</span>
                  Preferred Next Step
                </label>
                <div className="relative mt-2">
                  <select
                    id="dossier-next-step"
                    name="nextStep"
                    required
                    value={nextStep}
                    onChange={(event) => {
                      setNextStep(event.target.value);
                      clearFieldError('nextStep');
                    }}
                    aria-invalid={Boolean(errors.nextStep)}
                    aria-describedby={errors.nextStep ? 'dossier-next-step-error' : undefined}
                    className={`min-h-[48px] w-full cursor-pointer appearance-none rounded-none border-0 border-b border-[#D8D2C7] bg-transparent py-3 pr-8 pl-0 text-[0.95rem] transition-colors duration-300 focus:border-[#9A7B56] focus:outline-none ${
                      nextStep ? 'text-[#1A1B1A]' : 'text-[#6B665E]'
                    }`}
                  >
                    <option value="" disabled className="bg-[#F4F1EA]">
                      Select preferred consultation mode
                    </option>
                    {INQUIRY_SECTION_DATA.nextSteps.map((step) => (
                      <option key={step} value={step} className="bg-[#F4F1EA] text-[#1A1B1A]">
                        {step}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={15}
                    strokeWidth={1.35}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-[#6B665E]"
                  />
                </div>
                <AnimatePresence>
                  {errors.nextStep && (
                    <motion.p
                      id="dossier-next-step-error"
                      role="alert"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                      transition={feedbackTransition}
                      className="mt-2 text-xs text-[#8A3B2B]"
                    >
                      {errors.nextStep}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Field 05 — Mobile / WhatsApp Number */}
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor="dossier-mobile" className="text-sm font-medium text-[#1A1B1A]">
                    <span className="tech-label mr-3 text-[#6B665E]">05</span>
                    Mobile / WhatsApp Number
                  </label>
                  <span className="tech-label text-[#6B665E]">Include country code</span>
                </div>
                <input
                  id="dossier-mobile"
                  name="mobile"
                  type="tel"
                  inputMode="tel"
                  required
                  autoComplete="tel"
                  value={mobile}
                  onChange={(event) => {
                    setMobile(event.target.value);
                    clearFieldError('mobile');
                  }}
                  placeholder="Include country code (10–15 digits)"
                  aria-invalid={Boolean(errors.mobile)}
                  aria-describedby={errors.mobile ? 'dossier-mobile-error' : undefined}
                  className="mt-2 min-h-[48px] w-full rounded-none border-0 border-b border-[#D8D2C7] bg-transparent px-0 py-3 font-mono text-sm tracking-[0.04em] text-[#1A1B1A] placeholder:font-sans placeholder:tracking-normal placeholder:text-[#6B665E]/70 transition-colors duration-300 focus:border-[#9A7B56] focus:outline-none"
                />
                <AnimatePresence>
                  {errors.mobile && (
                    <motion.p
                      id="dossier-mobile-error"
                      role="alert"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                      transition={feedbackTransition}
                      className="mt-2 text-xs text-[#8A3B2B]"
                    >
                      {errors.mobile}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Submit Action & Configuration Notice */}
              <div className="space-y-5 pt-2">
                {!recipientStatus.isValid && (
                  <p
                    data-testid="whatsapp-config-notice"
                    className="border-l-2 border-[#9A7B56] pl-4 text-xs leading-relaxed text-[#6B665E]"
                  >
                    Live WhatsApp transmission is inactive in this concept demo (
                    <span className="font-mono text-[#1A1B1A]">VITE_WHATSAPP_NUMBER</span> not configured).
                    Form validation remains active and does not open or store external links.
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-5">
                  <button
                    type="submit"
                    className={`group tech-label inline-flex min-h-[52px] cursor-pointer items-center gap-3 border px-7 transition-colors duration-300 ${
                      recipientStatus.isValid
                        ? 'border-[#1A1B1A] bg-[#1A1B1A] text-[#F4F1EA] hover:border-[#9A7B56] hover:bg-[#9A7B56]'
                        : 'border-[#1A1B1A]/35 bg-transparent text-[#1A1B1A] hover:border-[#9A7B56]'
                    }`}
                  >
                    <span>
                      {recipientStatus.isValid ? 'Request Private Dossier' : 'Validate Dossier Inquiry'}
                    </span>
                    <ArrowUpRight
                      size={14}
                      strokeWidth={1.35}
                      className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </button>

                  <p className="text-xs text-[#6B665E]">{INQUIRY_SECTION_DATA.privacyNote}</p>
                </div>

                <AnimatePresence>
                  {statusFeedback && (
                    <motion.div
                      role="status"
                      aria-live="polite"
                      data-testid="viewing-status-feedback"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                      transition={feedbackTransition}
                      className="border-t border-[#9A7B56]/60 pt-4 text-sm leading-relaxed text-[#1A1B1A]"
                    >
                      {statusFeedback.text}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
