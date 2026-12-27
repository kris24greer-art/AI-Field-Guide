import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { ALL_RESEARCH_CITATIONS, CONTACT_INFO } from '../data/fieldGuideContent';
import {
  buildConsultationMailto,
  ConsultationFormErrors,
  ConsultationFormValues,
  ConsultationInterest,
  formatInterestLabel,
  validateConsultationForm,
} from '../utils/diagnostic';
import { useBlobVideoUrl } from '../utils/useBlobVideoUrl';
import { springScrollToHash } from '../utils/magneticScroll';
import { LegalModal, LegalPolicyKey } from './LegalModal';
import { SectionPhaseReveal, SectionSeam } from './SectionPhaseReveal';

interface ConsultationFooterProps {
  selectedInterest: ConsultationInterest;
  onInterestChange: (interest: ConsultationInterest) => void;
}

const INTEREST_PILLS: Array<{ value: ConsultationInterest; label: string }> = [
  { value: 'path-1', label: 'Core-Team Pilot ($295)' },
  { value: 'path-2', label: 'Growth Multipliers' },
  { value: 'both', label: 'Founding All-In Bundle' },
  { value: 'not-sure', label: 'Discovery Coffee' },
];

export const ConsultationFooter: React.FC<ConsultationFooterProps> = ({
  selectedInterest,
  onInterestChange,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [contact, setContact] = useState('');
  const [note, setNote] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [activeLegalPolicy, setActiveLegalPolicy] = useState<LegalPolicyKey | null>(null);
  const [errors, setErrors] = useState<ConsultationFormErrors>({});
  const [submittedValues, setSubmittedValues] = useState<ConsultationFormValues | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isSectionVisible, setIsSectionVisible] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const bookendVideoUrl = useBlobVideoUrl(
    '/media/hero-lake-loop-video.mp4?v=9',
    !reducedMotion && shouldLoadVideo
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Load calm lake loop when approaching the bottom section, and pause when far offscreen
  useEffect(() => {
    if (reducedMotion) return;
    const el = sectionRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoadVideo(true);
      setIsSectionVisible(true);
      return;
    }

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadVideo(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: '1500px 0px' }
    );

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        setIsSectionVisible(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '200px 0px' }
    );

    preloadObserver.observe(el);
    visibilityObserver.observe(el);
    return () => {
      preloadObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion || videoFailed || !bookendVideoUrl) return;
    const video = videoRef.current;
    if (!video) return;

    const syncPlayState = () => {
      if (isSectionVisible) {
        const p = video.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
      } else {
        video.pause();
      }
    };

    syncPlayState();
    video.addEventListener('loadeddata', syncPlayState);
    return () => video.removeEventListener('loadeddata', syncPlayState);
  }, [reducedMotion, videoFailed, bookendVideoUrl, isSectionVisible]);

  useEffect(() => {
    if (submittedValues && submittedValues.interest !== selectedInterest) {
      setSubmittedValues(null);
    }
  }, [selectedInterest, submittedValues]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values: ConsultationFormValues = {
      fullName,
      businessName,
      contact,
      interest: selectedInterest,
      note,
      consentAccepted,
    };

    const nextErrors = validateConsultationForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmittedValues(values);
  };

  const handleReset = () => {
    setFullName('');
    setBusinessName('');
    setContact('');
    setNote('');
    setConsentAccepted(false);
    setErrors({});
    setSubmittedValues(null);
  };

  return (
    <div id="book-call" className="scroll-mt-0 bg-[#0A0E12]">
      {/* Section 07: Calm Twilight Lake Bookend with Floating Frosted-Glass Panels */}
      <section
        id="consultation"
        ref={sectionRef}
        aria-labelledby="consultation-heading"
        className="relative overflow-x-clip py-16 sm:py-28"
      >
        {/* Sticky 100dvh twilight lake backdrop so tall mobile layouts never stretch/zoom the landscape */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
            {/* High-res calm twilight lake poster at 100% native clarity */}
            <img
              src="/media/hero-lake-plain.jpeg?v=9"
              alt=""
              aria-hidden="true"
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center opacity-100"
            />

            {/* Calm looping twilight lake video (zero scrim, zero tinting) */}
            {!reducedMotion && !videoFailed && bookendVideoUrl && (
              <video
                ref={videoRef}
                src={bookendVideoUrl}
                poster="/media/hero-lake-plain.jpeg?v=9"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-hidden="true"
                onError={() => setVideoFailed(true)}
                className="absolute inset-0 h-full w-full object-cover object-center opacity-100"
              />
            )}
          </div>
        </div>

        {/* Subtle directional dark scrim behind consultation header & copy over twilight clouds */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-b from-[#0A0E12]/68 via-[#0A0E12]/38 to-[#0A0E12]/58"
        />

        {/* Soft top & bottom obsidian feathers ONLY — seamless melt from bottom lake & into footer */}
        <SectionSeam className="pointer-events-none absolute inset-x-0 top-0 z-[6]" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-16 sm:h-24 bg-gradient-to-b from-[#0A0E12] via-[#0A0E12]/55 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-16 sm:h-24 bg-gradient-to-t from-[#0A0E12] via-[#0A0E12]/55 to-transparent"
        />
        <SectionSeam className="pointer-events-none absolute inset-x-0 bottom-0 z-[6]" />

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
          <SectionPhaseReveal>
            <div className="max-w-2xl">
              <p className="eyebrow-glass-pill rounded-2xl sm:rounded-full flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:gap-1.5 text-[12.5px] sm:text-[13px] font-medium tracking-wide text-[#F4F7FA]">
                <span>06. Start a Conversation</span>
                <span className="hidden sm:inline text-[#BCCAD8]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#DCE5EE]">Central Point, Oregon</span>
              </p>
              <h2
                id="consultation-heading"
                className="hero-text-shadow mt-3 text-[clamp(1.85rem,3.6vw,2.75rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-[#F4F7FA]"
              >
                Book a free 30-min discovery coffee
              </h2>
              <p className="hero-text-shadow mt-3 text-[15px] sm:text-base leading-relaxed text-[#F4F7FA]">
                Tell me a little about your business and what is eating up your week. We will walk
                through your options in plain English—and if AI is not the right move yet, I will tell
                you straight.
              </p>
            </div>
          </SectionPhaseReveal>

          <SectionPhaseReveal delayMs={90}>
            <div className="mt-10 grid gap-7 lg:grid-cols-12 items-start">
            {/* Frosted-Glass Consultation Form Column */}
            <div className="glass-panel rounded-2xl p-6 sm:p-8 lg:col-span-7">
              {submittedValues ? (
                <div
                  className="space-y-6"
                  role="status"
                  aria-live="polite"
                  data-testid="form-confirmation"
                >
                  <div className="flex items-start gap-3.5">
                    <CheckCircle2
                      className="mt-0.5 h-6 w-6 shrink-0 text-[#64C8F0]"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="text-xl font-semibold text-[#F4F7FA]">
                        Request ready for Kris
                      </h3>
                      <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#DCE5EE]">
                        Thanks, {submittedValues.fullName}. Your details for{' '}
                        <span className="font-semibold text-[#F4F7FA]">
                          {submittedValues.businessName}
                        </span>{' '}
                        ({formatInterestLabel(submittedValues.interest)}) are logged below. Because
                        this field guide is a standalone static site, tap the button below to send
                        your pre-filled email directly, or call Kris right away.
                      </p>
                    </div>
                  </div>

                  <dl className="grid gap-3 border-y border-white/14 py-4 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs text-[#BCCAD8]">Contact</dt>
                      <dd className="mt-1 font-medium text-[#F4F7FA]">{submittedValues.contact}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#BCCAD8]">Interested In</dt>
                      <dd className="mt-1 font-medium text-[#F4F7FA]">
                        {formatInterestLabel(submittedValues.interest)}
                      </dd>
                    </div>
                    {submittedValues.note.trim() && (
                      <div className="sm:col-span-2">
                        <dt className="text-xs text-[#BCCAD8]">Note</dt>
                        <dd className="mt-1 text-[#DCE5EE]">{submittedValues.note}</dd>
                      </div>
                    )}
                  </dl>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={buildConsultationMailto(submittedValues)}
                      className="apple-bubble-btn inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#F4F7FA] px-5 py-2.5 text-sm font-semibold text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_8px_22px_rgba(0,0,0,0.3)] hover:bg-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>Send Pre-Filled Email to Kris</span>
                    </a>

                    <a
                      href={CONTACT_INFO.phoneHref}
                      className="apple-glass-pill inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-[#F4F7FA] hover:text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      <span>Call {CONTACT_INFO.phoneDisplay}</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="apple-glass-pill min-h-[42px] rounded-full px-4 text-xs font-medium text-[#DCE5EE] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
                    >
                      Edit details
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="consult-full-name"
                        className="block text-sm font-medium text-[#F4F7FA]"
                      >
                        Full Name
                      </label>
                      <input
                        id="consult-full-name"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        required
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                        }}
                        placeholder="e.g., Jordan Vance"
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={errors.fullName ? 'err-full-name' : undefined}
                        className="apple-glass-input mt-2 block min-h-[46px] w-full rounded-xl px-4 py-2.5 text-sm text-[#F4F7FA] placeholder:text-[#C4D2DF]/85 focus:outline-none"
                      />
                      {errors.fullName && (
                        <p id="err-full-name" role="alert" className="mt-1.5 text-xs font-medium text-[#F2845C]">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="consult-business-name"
                        className="block text-sm font-medium text-[#F4F7FA]"
                      >
                        Business Name
                      </label>
                      <input
                        id="consult-business-name"
                        name="businessName"
                        type="text"
                        autoComplete="organization"
                        required
                        value={businessName}
                        onChange={(e) => {
                          setBusinessName(e.target.value);
                          if (errors.businessName)
                            setErrors((prev) => ({ ...prev, businessName: undefined }));
                        }}
                        placeholder="e.g., Applegate Ridge Plumbing"
                        aria-invalid={Boolean(errors.businessName)}
                        aria-describedby={errors.businessName ? 'err-business-name' : undefined}
                        className="apple-glass-input mt-2 block min-h-[46px] w-full rounded-xl px-4 py-2.5 text-sm text-[#F4F7FA] placeholder:text-[#C4D2DF]/85 focus:outline-none"
                      />
                      {errors.businessName && (
                        <p id="err-business-name" role="alert" className="mt-1.5 text-xs font-medium text-[#F2845C]">
                          {errors.businessName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="consult-contact"
                      className="block text-sm font-medium text-[#F4F7FA]"
                    >
                      Email or Phone
                    </label>
                    <input
                      id="consult-contact"
                      name="contact"
                      type="text"
                      required
                      value={contact}
                      onChange={(e) => {
                        setContact(e.target.value);
                        if (errors.contact) setErrors((prev) => ({ ...prev, contact: undefined }));
                      }}
                      placeholder="name@company.com or (541) 555-0199"
                      aria-invalid={Boolean(errors.contact)}
                      aria-describedby={errors.contact ? 'err-contact' : undefined}
                      className="apple-glass-input mt-2 block min-h-[46px] w-full rounded-xl px-4 py-2.5 text-sm text-[#F4F7FA] placeholder:text-[#C4D2DF]/85 focus:outline-none"
                    />
                    {errors.contact && (
                      <p id="err-contact" role="alert" className="mt-1.5 text-xs font-medium text-[#F2845C]">
                        {errors.contact}
                      </p>
                    )}
                  </div>

                  {/* Interactive 1-Tap Interest Pill Buttons */}
                  <fieldset>
                    <legend className="text-sm font-medium text-[#F4F7FA]">
                      Interested In
                    </legend>
                    <div
                      className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2"
                      role="group"
                      aria-label="Interested in"
                      data-testid="interest-pills"
                    >
                      {INTEREST_PILLS.map((pill) => {
                        const isSelected = selectedInterest === pill.value;
                        const activeStyle =
                          pill.value === 'path-1'
                            ? 'apple-bubble-btn border border-[#F2845C]/80 bg-[#E0633C] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_20px_rgba(224,99,60,0.26)]'
                            : pill.value === 'path-2'
                            ? 'apple-bubble-btn border border-[#64C8F0]/80 bg-[#3AA7D6] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_20px_rgba(58,167,214,0.26)]'
                            : 'apple-bubble-btn border border-white/40 bg-[#F4F7FA] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_8px_20px_rgba(0,0,0,0.28)]';

                        return (
                          <button
                            key={pill.value}
                            type="button"
                            aria-pressed={isSelected}
                            data-testid={`interest-pill-${pill.value}`}
                            onClick={() => onInterestChange(pill.value)}
                            className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs sm:text-[13px] font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
                              isSelected
                                ? activeStyle
                                : 'apple-glass-pill text-[#DCE5EE] hover:text-white'
                            }`}
                          >
                            {pill.label}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div>
                    <label
                      htmlFor="consult-note"
                      className="block text-sm font-medium text-[#F4F7FA]"
                    >
                      Optional Note
                    </label>
                    <textarea
                      id="consult-note"
                      name="note"
                      rows={3}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="What takes up the most time in your week right now? (Optional)"
                      className="apple-glass-input mt-2 block w-full rounded-xl px-4 py-3 text-sm text-[#F4F7FA] placeholder:text-[#C4D2DF]/85 focus:outline-none"
                    />
                  </div>

                  {/* Required Unchecked-by-Default Explicit Consent Checkbox */}
                  <div className="rounded-xl border border-white/18 bg-[#0C1116]/66 backdrop-blur-lg shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] p-3.5">
                    <label
                      htmlFor="consult-consent"
                      className="flex items-start gap-3 cursor-pointer"
                    >
                      <input
                        id="consult-consent"
                        name="consentAccepted"
                        type="checkbox"
                        required
                        checked={consentAccepted}
                        data-testid="consult-consent-checkbox"
                        aria-invalid={Boolean(errors.consentAccepted)}
                        aria-describedby={errors.consentAccepted ? 'err-consent' : undefined}
                        onChange={(e) => {
                          setConsentAccepted(e.target.checked);
                          if (errors.consentAccepted) {
                            setErrors((prev) => ({ ...prev, consentAccepted: undefined }));
                          }
                        }}
                        className="mt-0.5 h-5 w-5 shrink-0 rounded border-white/30 bg-[#0A0E12] accent-[#3AA7D6] focus:outline-none focus:ring-2 focus:ring-[#64C8F0]"
                      />
                      <span className="text-xs sm:text-[13px] leading-relaxed text-[#DCE5EE]">
                        I agree to the{' '}
                        <button
                          type="button"
                          onClick={() => setActiveLegalPolicy('privacy')}
                          className="font-semibold text-[#64C8F0] underline decoration-[#64C8F0]/70 underline-offset-2 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
                        >
                          Privacy Policy
                        </button>{' '}
                        and{' '}
                        <button
                          type="button"
                          onClick={() => setActiveLegalPolicy('terms')}
                          className="font-semibold text-[#64C8F0] underline decoration-[#64C8F0]/70 underline-offset-2 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
                        >
                          Terms of Service
                        </button>
                        , and consent to be contacted by KCG Consulting via email, phone, or SMS
                        about my request. Reply STOP to opt out of SMS anytime.
                      </span>
                    </label>
                    {errors.consentAccepted && (
                      <p
                        id="err-consent"
                        role="alert"
                        data-testid="err-consent"
                        className="mt-2 pl-8 text-xs font-medium text-[#F2845C]"
                      >
                        {errors.consentAccepted}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <button
                      type="submit"
                      data-testid="consult-submit-btn"
                      className="apple-bubble-btn inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#F4F7FA] px-6 py-3 text-sm font-semibold text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_8px_24px_rgba(0,0,0,0.34)] hover:bg-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E12]"
                    >
                      Request Discovery Coffee
                    </button>
                    <p className="text-xs text-[#DCE5EE]">
                      Direct response from Kris · Never sold or shared.
                    </p>
                  </div>
                </form>
              )}
            </div>

            {/* Frosted-Glass Direct Local Contact Card */}
            <aside className="glass-panel rounded-2xl p-6 sm:p-8 lg:col-span-5">
              <p className="text-xs font-semibold tracking-wide text-[#64C8F0]">
                Direct Local Contact
              </p>
              <h3 className="mt-2 text-2xl font-semibold text-[#F4F7FA]">
                {CONTACT_INFO.founder}
              </h3>
              <p className="mt-1 text-sm font-medium text-[#DCE5EE]">{CONTACT_INFO.role}</p>

              <div className="mt-6 space-y-4 border-t border-white/14 pt-6 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#64C8F0]" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-[#F4F7FA]">{CONTACT_INFO.location}</p>
                    <p className="mt-0.5 text-xs text-[#BCCAD8]">{CONTACT_INFO.serviceArea}</p>
                  </div>
                </div>

                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="flex min-h-[40px] items-center gap-3 text-[#F4F7FA] hover:text-[#64C8F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#64C8F0]" aria-hidden="true" />
                  <span>{CONTACT_INFO.email}</span>
                </a>

                <a
                  href={CONTACT_INFO.phoneHref}
                  className="flex min-h-[40px] items-center gap-3 tabular-nums text-[#F4F7FA] hover:text-[#64C8F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#64C8F0]" aria-hidden="true" />
                  <span>{CONTACT_INFO.phoneDisplay}</span>
                </a>

                <a
                  href={CONTACT_INFO.mainSiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[40px] items-center gap-3 text-[#DCE5EE] hover:text-[#F4F7FA] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
                >
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Main Website: {CONTACT_INFO.mainSiteLabel}</span>
                </a>
              </div>

              <div className="mt-6 border-t border-white/14 pt-5 text-sm leading-relaxed text-[#DCE5EE]">
                Prefer a quick phone call or coffee in Central Point or Medford? Reach out directly
                anytime—no call centers, no outsourced account managers.
              </div>
            </aside>
            </div>
          </SectionPhaseReveal>
        </div>
      </section>

      {/* Slim Clean Obsidian Footer Bar with Privacy Note, Legal Modals & Clickable Research Citations */}
      <footer className="border-t border-white/12 bg-[#0A0E12] py-10">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-5 space-y-2.5">
              <p className="text-sm font-semibold text-[#F4F7FA]">
                KCG Consulting · AI Field Guide
              </p>
              <p className="text-xs leading-relaxed text-[#DCE5EE] max-w-sm">
                Privacy &amp; No-Spam Note: Your contact information is only used to reply to your
                consultation request. We never sell client lists, run automated spam drips, or train
                public AI models on your business data.
              </p>
              <p className="text-xs text-[#BCCAD8]">
                Central Point, OR ·{' '}
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="hover:text-[#64C8F0] transition-colors"
                >
                  {CONTACT_INFO.email}
                </a>{' '}
                ·{' '}
                <a
                  href={CONTACT_INFO.phoneHref}
                  className="tabular-nums whitespace-nowrap hover:text-[#64C8F0] transition-colors"
                >
                  {CONTACT_INFO.phoneDisplay}
                </a>
              </p>
            </div>

            <div className="md:col-span-7">
              <p className="text-xs font-semibold text-[#F4F7FA]">
                Cited Primary Research Sources (2026)
              </p>
              <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {ALL_RESEARCH_CITATIONS.map((cite) => {
                  const lastSpace = cite.label.lastIndexOf(' ');
                  const prefix = lastSpace >= 0 ? cite.label.slice(0, lastSpace + 1) : '';
                  const trailing = lastSpace >= 0 ? cite.label.slice(lastSpace + 1) : cite.label;
                  return (
                    <li key={cite.url}>
                      <a
                        href={cite.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline text-xs leading-relaxed text-[#BCCAD8] hover:text-[#64C8F0] transition-colors"
                      >
                        {prefix}
                        <span className="whitespace-nowrap">
                          {trailing}
                          <ArrowUpRight className="ml-1 inline-block h-3 w-3 align-[-0.125em]" aria-hidden="true" />
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-4 border-t border-white/12 pt-5 text-xs text-[#BCCAD8]">
            {/* Legal & Privacy Policy Modal Links */}
            <div
              className="flex flex-wrap items-center gap-x-5 gap-y-2"
              aria-label="Legal and privacy policies"
            >
              <button
                type="button"
                data-testid="footer-legal-privacy"
                onClick={() => setActiveLegalPolicy('privacy')}
                className="font-medium text-[#DCE5EE] hover:text-[#64C8F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                data-testid="footer-legal-terms"
                onClick={() => setActiveLegalPolicy('terms')}
                className="font-medium text-[#DCE5EE] hover:text-[#64C8F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
              >
                Terms of Service
              </button>
              <button
                type="button"
                data-testid="footer-legal-disclaimer"
                onClick={() => setActiveLegalPolicy('disclaimer')}
                className="font-medium text-[#DCE5EE] hover:text-[#64C8F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
              >
                AI &amp; Results Disclaimer
              </button>
              <button
                type="button"
                data-testid="footer-legal-accessibility"
                onClick={() => setActiveLegalPolicy('accessibility')}
                className="font-medium text-[#DCE5EE] hover:text-[#64C8F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
              >
                Accessibility Statement
              </button>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p>© {new Date().getFullYear()} KCG Consulting · Central Point, Oregon</p>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#why-ai"
                  onClick={(e) => {
                    if (springScrollToHash('#why-ai')) e.preventDefault();
                  }}
                  className="hover:text-[#F4F7FA] transition-colors"
                >
                  Why AI
                </a>
                <a
                  href="#path-1"
                  onClick={(e) => {
                    if (springScrollToHash('#path-1')) e.preventDefault();
                  }}
                  className="hover:text-[#F4F7FA] transition-colors"
                >
                  Core AI
                </a>
                <a
                  href="#path-2"
                  onClick={(e) => {
                    if (springScrollToHash('#path-2')) e.preventDefault();
                  }}
                  className="hover:text-[#F4F7FA] transition-colors"
                >
                  Multipliers
                </a>
                <a
                  href="#find-your-fit"
                  onClick={(e) => {
                    if (springScrollToHash('#find-your-fit')) e.preventDefault();
                  }}
                  className="hover:text-[#F4F7FA] transition-colors"
                >
                  Find Your Fit
                </a>
                <a
                  href={CONTACT_INFO.mainSiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F4F7FA] transition-colors"
                >
                  kcgconsultingor.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <LegalModal
        activePolicy={activeLegalPolicy}
        onClose={() => setActiveLegalPolicy(null)}
      />
    </div>
  );
};
