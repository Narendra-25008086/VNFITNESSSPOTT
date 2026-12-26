import { type FormEvent, useEffect, useState } from 'react';
import { Hand, Loader2, MessageCircle, Phone, RotateCcw } from 'lucide-react';
import { GYM_CONTACT, type InterestOption } from '../data/gymData';

interface EnquiryRecord {
  id: string;
  name: string;
  phone: string;
  interest: InterestOption;
  goal: string;
  preferredTime: string;
  selectedPlan?: string | null;
  createdAt: string;
}

interface EnquiryFormProps {
  selectedInterest: InterestOption | '';
  selectedPlan: string | null;
  onInterestChange: (value: InterestOption | '') => void;
  onClearPlan: () => void;
}

const PHONE_FORMAT_RE = /^[+\d\s\-()]{10,20}$/;
const SHEETS_WEBHOOK_FALLBACK_URL =
  'https://script.google.com/macros/s/AKfycbwXQV3WTLKQPHztJn8XrKSp1om2arUFKWDKR0lL_lcLaXjHzSEncyReFninE4ZHodJXKA/exec';

export function EnquiryForm({
  selectedInterest,
  selectedPlan,
  onInterestChange,
  onClearPlan,
}: EnquiryFormProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [goal, setGoal] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<EnquiryRecord | null>(null);
  const [sheetSaved, setSheetSaved] = useState<boolean | null>(null);

  useEffect(() => {
    if (error) setError(null);
  }, [name, phone, selectedInterest, goal, preferredTime]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.replace(/[\u0000-\u001F\u007F]/g, ' ').trim();
    const trimmedPhone = phone.trim();
    const digits = trimmedPhone.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!PHONE_FORMAT_RE.test(trimmedPhone) || digits.length < 10 || digits.length > 15) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (!selectedInterest) {
      setError('Please select your interest.');
      return;
    }
    if (!goal) {
      setError('Please select your goal.');
      return;
    }
    if (!preferredTime) {
      setError('Please select your preferred time.');
      return;
    }

    const record: EnquiryRecord = {
      id: `${Date.now()}`,
      name: trimmedName,
      phone: trimmedPhone,
      interest: selectedInterest,
      goal,
      preferredTime,
      selectedPlan,
      createdAt: new Date().toISOString(),
    };

    setIsSubmitting(true);
    let saved = false;
    try {
      const apiRes = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      });
      if (apiRes.ok) {
        const data = (await apiRes.json().catch(() => null)) as {
          ok?: boolean;
          sheetSaved?: boolean;
        } | null;
        saved = Boolean(data?.ok && data?.sheetSaved !== false);
      }
    } catch {
      // Fallback below handles static hosts or unreachable backend
    }

    if (!saved) {
      const escapeSheetCell = (val: string) =>
        /^[=+\-@\t\r]/.test(val) ? `'${val}` : val;
      try {
        const directRes = await fetch(SHEETS_WEBHOOK_FALLBACK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          redirect: 'follow',
          body: JSON.stringify({
            submittedAt: record.createdAt,
            name: escapeSheetCell(record.name),
            phone: escapeSheetCell(record.phone),
            interest: escapeSheetCell(record.interest),
            goal: escapeSheetCell(record.goal),
            preferredTime: escapeSheetCell(record.preferredTime),
            selectedPlan: escapeSheetCell(record.selectedPlan || '—'),
          }),
        });
        const contentType = directRes.headers.get('content-type') || '';
        saved = directRes.ok && !contentType.includes('text/html');
      } catch {
        saved = false;
      }
    }

    setIsSubmitting(false);
    setSheetSaved(saved);
    setSubmitted(record);
    setError(null);
  };

  const resetForm = () => {
    setSubmitted(null);
    setSheetSaved(null);
    setName('');
    setPhone('');
    onInterestChange('');
    setGoal('');
    setPreferredTime('');
    setError(null);
  };

  const buildWhatsAppUrl = (record: EnquiryRecord) => {
    const planLine = record.selectedPlan ? `\nPlan: ${record.selectedPlan}` : '';
    const message = `Hi VN Fitness Spott, my name is ${record.name} (${record.phone}).${planLine}\nInterested in: ${record.interest}\nGoal: ${record.goal}\nPreferred time: ${record.preferredTime}`;
    return `https://wa.me/${GYM_CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  return (
    <section
      id="enquiry"
      aria-labelledby="enquiry-heading"
      className="border-b border-outline"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20">
        <div className="lg:grid lg:grid-cols-12 lg:gap-12 lg:items-start">
          {/* Desktop Context Column */}
          <div className="hidden lg:flex lg:col-span-5 flex-col gap-5 pt-2">
            <div>
              <span className="font-mono text-xs text-primary uppercase tracking-wider block mb-2">
                {GYM_CONTACT.landmark}
              </span>
              <h2 className="font-headline text-[48px] leading-[1.02] text-on-surface uppercase tracking-[1px]">
                Walk In Or Drop Your <span className="text-primary">Number</span>
              </h2>
            </div>
            <p className="font-body text-base text-on-surface-variant leading-relaxed">
              We&apos;ll help you pick the right split, check your starting point,
              and schedule a free floor orientation with our coaches.
            </p>
            <div className="border-t border-outline pt-5 space-y-2 font-body text-sm text-on-surface-variant">
              <p className="font-mono text-xs text-primary uppercase tracking-wider">
                Open 7 Days a Week
              </p>
              <p>
                <span className="text-on-surface font-semibold">Mon–Sat Morning:</span> 5:00 AM – 10:30 AM
              </p>
              <p>
                <span className="text-on-surface font-semibold">Ladies Only:</span> 11:00 AM – 3:30 PM
              </p>
              <p>
                <span className="text-on-surface font-semibold">Mon–Sat Evening:</span> 4:00 PM – 10:00 PM
              </p>
              <p>
                <span className="text-on-surface font-semibold">Sunday:</span> 6:00 AM – 10:00 AM only
              </p>
              <p className="pt-1 flex items-center gap-2">
                <span className="text-on-surface font-semibold">Direct Call:</span>
                <a
                  href={GYM_CONTACT.phoneHref}
                  aria-label="Call VN Fitness Spott"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-sm border border-outline-gold bg-surface-container text-primary hover:bg-primary hover:text-on-primary transition-colors"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                </a>
              </p>
              <p>
                <span className="text-on-surface font-semibold">Email:</span>{' '}
                <a href={GYM_CONTACT.emailHref} className="text-primary hover:underline font-mono break-all">
                  {GYM_CONTACT.email}
                </a>
              </p>
            </div>
          </div>

          {/* Enquiry Card */}
          <div className="lg:col-span-7 bg-surface-container/90 backdrop-blur-md border border-outline-gold rounded-sm p-6 md:p-8">
            <h2
              id="enquiry-heading"
              className="font-headline text-[30px] md:text-[38px] leading-tight text-on-surface uppercase tracking-[0.8px] mb-1"
            >
              Start Your <span className="text-primary">Admission</span>
            </h2>
            <p className="font-body text-sm md:text-base text-on-surface-variant mb-6">
              Drop your number. We&apos;ll call or WhatsApp you back.
            </p>

            {!submitted ? (
              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                {selectedPlan && (
                  <div className="flex items-center justify-between gap-2 bg-primary-container border border-outline-gold px-3 py-2 rounded-xs">
                    <span className="font-mono text-xs text-primary uppercase">
                      Selected Plan: {selectedPlan}
                    </span>
                    <button
                      type="button"
                      onClick={onClearPlan}
                      className="font-mono text-[11px] text-on-surface-variant hover:text-on-surface underline uppercase cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                )}

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-xs text-on-surface uppercase tracking-wider font-semibold">
                    Name <span className="text-error" aria-hidden="true">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                    className="bg-surface-container-high border border-outline focus:border-primary focus:ring-1 focus:ring-primary text-on-surface placeholder-on-surface-variant/70 rounded-sm px-3.5 py-3 text-sm md:text-base outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-xs text-on-surface uppercase tracking-wider font-semibold">
                    Phone <span className="text-error" aria-hidden="true">*</span>
                  </span>
                  <div className="relative flex items-center">
                    <Phone
                      className="w-4 h-4 absolute left-3.5 text-primary pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="tel"
                      required
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Enter your mobile number"
                      autoComplete="tel"
                      className="w-full bg-surface-container-high border border-outline focus:border-primary focus:ring-1 focus:ring-primary text-on-surface placeholder-on-surface-variant/70 rounded-sm pl-10 pr-3.5 py-3 text-sm md:text-base outline-none"
                    />
                  </div>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-xs text-on-surface uppercase tracking-wider font-semibold">
                    Interested In <span className="text-error" aria-hidden="true">*</span>
                  </span>
                  <select
                    required
                    value={selectedInterest}
                    onChange={(e) => onInterestChange(e.target.value as InterestOption | '')}
                    className={`bg-surface-container-high border border-outline focus:border-primary focus:ring-1 focus:ring-primary rounded-sm px-3.5 py-3 text-sm md:text-base outline-none cursor-pointer ${
                      selectedInterest ? 'text-on-surface' : 'text-on-surface-variant'
                    }`}
                  >
                    <option value="" disabled>
                      Select your interest
                    </option>
                    <option value="Weight Training">Weight Training</option>
                    <option value="Cardio">Cardio</option>
                    <option value="Personal Training">Personal Training</option>
                    <option value="Diet Plan">Diet Plan</option>
                    <option value="Affordable Supplements">Affordable Supplements</option>
                  </select>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs text-on-surface uppercase tracking-wider font-semibold">
                      Goal <span className="text-error" aria-hidden="true">*</span>
                    </span>
                    <select
                      required
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      className={`bg-surface-container-high border border-outline focus:border-primary focus:ring-1 focus:ring-primary rounded-sm px-3.5 py-3 text-sm md:text-base outline-none cursor-pointer ${
                        goal ? 'text-on-surface' : 'text-on-surface-variant'
                      }`}
                    >
                      <option value="" disabled>
                        Select your goal
                      </option>
                      <option value="Weight Loss">Weight Loss</option>
                      <option value="Muscle Gain">Muscle Gain</option>
                      <option value="General Fitness">General Fitness</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs text-on-surface uppercase tracking-wider font-semibold">
                      Preferred Time <span className="text-error" aria-hidden="true">*</span>
                    </span>
                    <select
                      required
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      className={`bg-surface-container-high border border-outline focus:border-primary focus:ring-1 focus:ring-primary rounded-sm px-3.5 py-3 text-sm md:text-base outline-none cursor-pointer ${
                        preferredTime ? 'text-on-surface' : 'text-on-surface-variant'
                      }`}
                    >
                      <option value="" disabled>
                        Select preferred time
                      </option>
                      <option value="Morning (5:00–10:30 AM Mon–Sat · Sun 6:00–10:00 AM)">Morning (5:00–10:30 AM Mon–Sat · Sun 6:00–10:00 AM)</option>
                      <option value="Ladies Only (11:00 AM–3:30 PM)">Ladies Only (11:00 AM–3:30 PM)</option>
                      <option value="Evening (4:00–10:00 PM · Mon–Sat)">Evening (4:00–10:00 PM · Mon–Sat)</option>
                    </select>
                  </label>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="font-body text-xs text-error bg-error/10 border border-error/40 px-3 py-2 rounded-xs"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="gold-sheen-btn inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-bright text-on-primary font-label font-bold py-3.5 px-6 rounded-sm uppercase tracking-wider text-sm mt-1 cursor-pointer transition-colors disabled:opacity-60"
                >
                  {isSubmitting && (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  )}
                  <span>{isSubmitting ? 'Submitting...' : 'Submit Enquiry'}</span>
                </button>
              </form>
            ) : (
              <div
                aria-live="polite"
                className="py-6 text-center flex flex-col items-center gap-3"
              >
                <div className="w-14 h-14 rounded-full bg-primary-container border border-outline-gold flex items-center justify-center text-primary">
                  <Hand className="w-7 h-7" aria-hidden="true" />
                </div>
                <h3 className="font-headline text-[30px] leading-tight text-primary uppercase tracking-[0.6px]">
                  Got it. We&apos;ll call you soon.
                </h3>
                <p className="font-body text-sm md:text-base text-on-surface-variant max-w-md">
                  Senthilkumar A or our front desk will reach out to{' '}
                  <span className="text-on-surface font-mono">{submitted.phone}</span>{' '}
                  shortly regarding {submitted.interest}
                  {submitted.selectedPlan ? ` (${submitted.selectedPlan})` : ''}.
                </p>
                {sheetSaved === true && (
                  <p className="font-mono text-xs text-success">
                    Enquiry recorded successfully.
                  </p>
                )}
                {sheetSaved === false && (
                  <p className="font-mono text-xs text-error">
                    Auto-save could not connect right now — please tap Send on WhatsApp below.
                  </p>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-3 w-full sm:w-auto">
                  <a
                    href={buildWhatsAppUrl(submitted)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gold-sheen-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-bright text-on-primary font-label text-xs font-bold px-5 py-3 rounded-sm uppercase tracking-wider"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Send on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-surface-container-high border border-outline hover:border-primary text-on-surface font-label text-xs font-bold px-5 py-3 rounded-sm uppercase tracking-wider cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    New Enquiry
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
