import React, { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { CONTACT_INFO, RESEARCH_STATS } from '../data/fieldGuideContent';
import {
  buildConsultationMailto,
  ConsultationFormErrors,
  ConsultationFormValues,
  ConsultationInterest,
  formatInterestLabel,
  validateConsultationForm,
} from '../utils/diagnostic';

interface ConsultationFooterProps {
  selectedInterest: ConsultationInterest;
  onInterestChange: (interest: ConsultationInterest) => void;
}

const INTEREST_OPTIONS: Array<{ value: ConsultationInterest; label: string }> = [
  { value: 'path-1', label: 'Path 1: AI Team Training' },
  { value: 'path-2', label: 'Path 2: Website & Automation' },
  { value: 'both', label: 'Both (Bundle)' },
  { value: 'not-sure', label: 'Not Sure Yet' },
];

export const ConsultationFooter: React.FC<ConsultationFooterProps> = ({
  selectedInterest,
  onInterestChange,
}) => {
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [contact, setContact] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<ConsultationFormErrors>({});
  const [submittedValues, setSubmittedValues] = useState<ConsultationFormValues | null>(null);

  useEffect(() => {
    // If user clicks a path CTA after already submitting, return to the form with updated selection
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
    setErrors({});
    setSubmittedValues(null);
  };

  return (
    <div id="book-call" className="scroll-mt-20 border-t border-white/10 bg-[#11171D]">
      {/* Section 07: Consultation Form & Direct Local Contact */}
      <section aria-labelledby="consultation-heading" className="py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium tracking-wide text-[#A3B1BD]">
              06. Start a Conversation · Central Point, Oregon
            </p>
            <h2
              id="consultation-heading"
              className="mt-3 text-[clamp(1.85rem,3.6vw,2.75rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-[#F4F6F8]"
            >
              Book a free 15-minute call
            </h2>
            <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[#A3B1BD]">
              Tell me a little about your business and what is eating up your week. We will walk
              through your options in plain English—and if AI is not the right move yet, I will tell
              you straight.
            </p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12 items-start">
            {/* Form Column */}
            <div className="rounded-2xl border border-white/12 bg-[#0A0E12] p-6 sm:p-8 lg:col-span-7">
              {submittedValues ? (
                <div className="space-y-6" role="status" aria-live="polite" data-testid="form-confirmation">
                  <div className="flex items-start gap-3.5">
                    <CheckCircle2
                      className="mt-0.5 h-6 w-6 shrink-0 text-[#64C8F0]"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="text-xl font-semibold text-[#F4F6F8]">
                        Request ready for Kris
                      </h3>
                      <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#D2DCE4]">
                        Thanks, {submittedValues.fullName}. Your details for{' '}
                        <span className="font-semibold text-[#F4F6F8]">
                          {submittedValues.businessName}
                        </span>{' '}
                        ({formatInterestLabel(submittedValues.interest)}) are logged below. Because
                        this field guide is a standalone static site, tap the button below to send
                        your pre-filled email directly, or call Kris right away.
                      </p>
                    </div>
                  </div>

                  <dl className="grid gap-3 border-y border-white/10 py-4 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs text-[#A3B1BD]">Contact</dt>
                      <dd className="mt-1 font-medium text-[#F4F6F8]">{submittedValues.contact}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#A3B1BD]">Interested In</dt>
                      <dd className="mt-1 font-medium text-[#F4F6F8]">
                        {formatInterestLabel(submittedValues.interest)}
                      </dd>
                    </div>
                    {submittedValues.note.trim() && (
                      <div className="sm:col-span-2">
                        <dt className="text-xs text-[#A3B1BD]">Note</dt>
                        <dd className="mt-1 text-[#D2DCE4]">{submittedValues.note}</dd>
                      </div>
                    )}
                  </dl>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={buildConsultationMailto(submittedValues)}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#F4F6F8] px-5 py-2.5 text-sm font-semibold text-[#0A0E12] hover:bg-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>Send Pre-Filled Email to Kris</span>
                    </a>

                    <a
                      href={CONTACT_INFO.phoneHref}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-white/16 bg-white/5 px-5 py-2.5 text-sm font-semibold text-[#F4F6F8] hover:bg-white/12 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      <span>Call {CONTACT_INFO.phoneDisplay}</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="min-h-[44px] px-3 text-xs font-medium text-[#A3B1BD] hover:text-[#F4F6F8] transition-colors"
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
                        className="block text-sm font-medium text-[#F4F6F8]"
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
                        className="mt-2 block min-h-[46px] w-full rounded-xl border border-white/14 bg-[#11171D] px-4 py-2.5 text-sm text-[#F4F6F8] placeholder:text-[#A3B1BD]/55 focus:border-[#64C8F0] focus:outline-none focus:ring-2 focus:ring-[#64C8F0]/35"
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
                        className="block text-sm font-medium text-[#F4F6F8]"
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
                        className="mt-2 block min-h-[46px] w-full rounded-xl border border-white/14 bg-[#11171D] px-4 py-2.5 text-sm text-[#F4F6F8] placeholder:text-[#A3B1BD]/55 focus:border-[#64C8F0] focus:outline-none focus:ring-2 focus:ring-[#64C8F0]/35"
                      />
                      {errors.businessName && (
                        <p id="err-business-name" role="alert" className="mt-1.5 text-xs font-medium text-[#F2845C]">
                          {errors.businessName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="consult-contact"
                        className="block text-sm font-medium text-[#F4F6F8]"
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
                        className="mt-2 block min-h-[46px] w-full rounded-xl border border-white/14 bg-[#11171D] px-4 py-2.5 text-sm text-[#F4F6F8] placeholder:text-[#A3B1BD]/55 focus:border-[#64C8F0] focus:outline-none focus:ring-2 focus:ring-[#64C8F0]/35"
                      />
                      {errors.contact && (
                        <p id="err-contact" role="alert" className="mt-1.5 text-xs font-medium text-[#F2845C]">
                          {errors.contact}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="consult-interest"
                        className="block text-sm font-medium text-[#F4F6F8]"
                      >
                        Interested In
                      </label>
                      <select
                        id="consult-interest"
                        name="interest"
                        value={selectedInterest}
                        onChange={(e) => onInterestChange(e.target.value as ConsultationInterest)}
                        className="mt-2 block min-h-[46px] w-full rounded-xl border border-white/14 bg-[#11171D] px-4 py-2.5 text-sm text-[#F4F6F8] focus:border-[#64C8F0] focus:outline-none focus:ring-2 focus:ring-[#64C8F0]/35"
                      >
                        {INTEREST_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-[#11171D] text-[#F4F6F8]">
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="consult-note"
                      className="block text-sm font-medium text-[#F4F6F8]"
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
                      className="mt-2 block w-full rounded-xl border border-white/14 bg-[#11171D] px-4 py-3 text-sm text-[#F4F6F8] placeholder:text-[#A3B1BD]/55 focus:border-[#64C8F0] focus:outline-none focus:ring-2 focus:ring-[#64C8F0]/35"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <button
                      type="submit"
                      className="inline-flex min-h-[48px] items-center justify-center rounded-lg bg-[#F4F6F8] px-6 py-3 text-sm font-semibold text-[#0A0E12] hover:bg-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0E12]"
                    >
                      Request 15-Min Call
                    </button>
                    <p className="text-xs text-[#A3B1BD]">
                      Direct response from Kris · Never sold or shared.
                    </p>
                  </div>
                </form>
              )}
            </div>

            {/* Direct Local Contact Card */}
            <aside className="rounded-2xl border border-white/12 bg-[#0A0E12] p-6 sm:p-8 lg:col-span-5">
              <p className="text-xs font-semibold tracking-wide text-[#64C8F0]">
                Direct Local Contact
              </p>
              <h3 className="mt-2 text-2xl font-semibold text-[#F4F6F8]">
                {CONTACT_INFO.founder}
              </h3>
              <p className="mt-1 text-sm font-medium text-[#A3B1BD]">{CONTACT_INFO.role}</p>

              <div className="mt-6 space-y-4 border-t border-white/10 pt-6 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A3B1BD]" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-[#F4F6F8]">{CONTACT_INFO.location}</p>
                    <p className="mt-0.5 text-xs text-[#A3B1BD]">{CONTACT_INFO.serviceArea}</p>
                  </div>
                </div>

                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="flex min-h-[40px] items-center gap-3 text-[#F4F6F8] hover:text-[#64C8F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#A3B1BD]" aria-hidden="true" />
                  <span>{CONTACT_INFO.email}</span>
                </a>

                <a
                  href={CONTACT_INFO.phoneHref}
                  className="flex min-h-[40px] items-center gap-3 tabular-nums text-[#F4F6F8] hover:text-[#64C8F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#A3B1BD]" aria-hidden="true" />
                  <span>{CONTACT_INFO.phoneDisplay}</span>
                </a>

                <a
                  href={CONTACT_INFO.mainSiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[40px] items-center gap-3 text-[#A3B1BD] hover:text-[#F4F6F8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] rounded"
                >
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Main Website: {CONTACT_INFO.mainSiteLabel}</span>
                </a>
              </div>

              <div className="mt-6 border-t border-white/10 pt-5 text-xs leading-relaxed text-[#A3B1BD]">
                Prefer a quick phone call or coffee in Central Point or Medford? Reach out directly
                anytime—no call centers, no outsourced account managers.
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer with Clickable Research Citations */}
      <footer className="border-t border-white/10 bg-[#0A0E12] py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-5 space-y-3">
              <p className="text-sm font-semibold text-[#F4F6F8]">
                KCG Consulting · AI Field Guide
              </p>
              <p className="text-xs leading-relaxed text-[#A3B1BD] max-w-sm">
                Privacy &amp; No-Spam Note: Your contact information is only used to reply to your
                consultation request. We never sell client lists, run automated spam drips, or train
                public AI models on your business data.
              </p>
            </div>

            <div className="md:col-span-7">
              <p className="text-xs font-semibold text-[#F4F6F8]">Cited Research Sources (2025–2026)</p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {RESEARCH_STATS.map((stat) => (
                  <li key={stat.id}>
                    <a
                      href={stat.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#A3B1BD] hover:text-[#64C8F0] transition-colors"
                    >
                      <span>{stat.sourceLabel}</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-white/8 pt-6 text-xs text-[#A3B1BD] sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} KCG Consulting · Central Point, Oregon</p>
            <div className="flex flex-wrap items-center gap-4">
              <a href="#why-ai" className="hover:text-[#F4F6F8] transition-colors">
                Why AI
              </a>
              <a href="#path-1" className="hover:text-[#F4F6F8] transition-colors">
                Path 1
              </a>
              <a href="#path-2" className="hover:text-[#F4F6F8] transition-colors">
                Path 2
              </a>
              <a href="#find-your-fit" className="hover:text-[#F4F6F8] transition-colors">
                Find Your Fit
              </a>
              <a
                href={CONTACT_INFO.mainSiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#F4F6F8] transition-colors"
              >
                kcgconsultingor.com
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
