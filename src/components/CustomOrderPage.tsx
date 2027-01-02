import { CheckCircle2, Heart, Instagram, MessageCircle, Send, Sparkles } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { submitCustomInquiry } from '../lib/storage';
import { buildWhatsAppUrl, INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../lib/supabase';
import { HOOP_SIZES, type Hoop } from '../types';

interface CustomOrderPageProps {
  inspiredByHoop?: Hoop | null;
  onClearInspired?: () => void;
}

const OCCASIONS = [
  'Birthday Gift',
  'Anniversary Gift',
  'Wedding Keepsake',
  'Housewarming',
  'Baby Shower',
  'Festive / Pooja Decor',
  'Home Corner Piece',
  'Just Because',
];

const PALETTE_CHIPS = [
  { label: 'Floral Rose', hex: '#C95A7A' },
  { label: 'Forest Green', hex: '#2F4838' },
  { label: 'Royal Navy', hex: '#1F2E4D' },
  { label: 'Antique Gold', hex: '#C69C3A' },
  { label: 'Raw Ivory', hex: '#EFE7DA' },
  { label: 'Dusty Mauve', hex: '#B98797' },
  { label: 'Sage Leaf', hex: '#768E79' },
  { label: 'Lavender', hex: '#8F7BA8' },
];

export function CustomOrderPage({
  inspiredByHoop,
  onClearInspired,
}: CustomOrderPageProps) {
  const [name, setName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [hoopSize, setHoopSize] = useState('6-inch wooden hoop');
  const [selectedColors, setSelectedColors] = useState<string[]>([
    'Floral Rose',
    'Forest Green',
  ]);
  const [extraColors, setExtraColors] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] = useState<string | null>(null);

  useEffect(() => {
    if (!inspiredByHoop) return;
    setHoopSize(inspiredByHoop.hoop_size);
    setMessage(
      `I loved "${inspiredByHoop.title}" and would love to request a custom hoop inspired by it!`,
    );
    if (inspiredByHoop.colors_used) {
      setExtraColors(inspiredByHoop.colors_used);
    }
  }, [inspiredByHoop]);

  const toggleColor = (label: string) => {
    setSelectedColors((prev) =>
      prev.includes(label) ? prev.filter((c) => c !== label) : [...prev, label],
    );
  };

  const combinedColors = [
    ...selectedColors,
    ...(extraColors.trim() ? [extraColors.trim()] : []),
  ].join(', ');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !message.trim()) {
      setError('Please enter your name and a short message about your hoop idea.');
      return;
    }

    setSubmitting(true);
    try {
      await submitCustomInquiry({
        name,
        contact_info: contactInfo,
        delivery_address: deliveryAddress,
        occasion,
        preferred_colors: combinedColors || 'Artist recommendation',
        hoop_size: hoopSize,
        message,
      });

      const summaryText = `Hi Uma! I'm ${name.trim()} and I'd love a custom embroidery hoop.\n• Occasion: ${occasion}\n• Hoop size: ${hoopSize}\n• Colors: ${combinedColors || 'Open to suggestions'}\n• Phone/WhatsApp: ${contactInfo.trim() || 'Will reply here'}${deliveryAddress.trim() ? `\n• Delivery Address: ${deliveryAddress.trim()}` : ''}\n• Idea: ${message.trim()}`;
      setSubmittedSummary(summaryText);
      setName('');
      setContactInfo('');
      setDeliveryAddress('');
      setMessage('');
      setExtraColors('');
      onClearInspired?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not send your inquiry right now. Please DM on Instagram or WhatsApp!',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C95A7A]">
          Custom Commissions
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-semibold text-[#1F2E4D] sm:text-5xl">
          Request a Custom Hoop
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#655C52] sm:text-base">
          Tell Uma about your occasion, favorite shades, and hoop size — or jump straight
          into a friendly DM on Instagram or WhatsApp.
        </p>
      </div>

      <div className="mt-9 grid gap-8 lg:grid-cols-12">
        {/* Form Column */}
        <div className="lg:col-span-7">
          {submittedSummary ? (
            <div className="animate-fade-up rounded-3xl border border-[#2F4838]/25 bg-white p-7 sm:p-9 hoop-card-shadow">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E9F0EB] text-[#2F4838]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-serif text-2xl sm:text-3xl font-semibold text-[#1F2E4D]">
                Thank you — your note is saved!
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#655C52]">
                For an even faster reply, feel free to send your summary directly to Uma on
                WhatsApp or Instagram DM below.
              </p>

              <pre className="mt-5 whitespace-pre-wrap rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] p-4 font-sans text-xs leading-relaxed text-[#2B2620]">
                {submittedSummary}
              </pre>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a
                  href={buildWhatsAppUrl(submittedSummary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#2F4838] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3D5B47]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Send on WhatsApp
                </a>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#C95A7A]/45 bg-[#F7E8ED] px-5 py-3 text-sm font-semibold text-[#C95A7A] transition hover:bg-[#C95A7A] hover:text-white"
                >
                  <Instagram className="h-4 w-4" />
                  DM on Instagram
                </a>
              </div>

              <button
                type="button"
                onClick={() => setSubmittedSummary(null)}
                className="cursor-pointer mt-5 text-sm font-medium text-[#655C52] underline-offset-4 hover:text-[#1F2E4D] hover:underline"
              >
                Send another custom request
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-[#EAE0D2] bg-white p-6 sm:p-8 hoop-card-shadow"
            >
              {inspiredByHoop && (
                <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-[#C69C3A]/35 bg-[#F6EFE0] px-4 py-3 text-xs text-[#6B5014]">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-[#C69C3A]" />
                    Inspired by <strong>{inspiredByHoop.title}</strong>
                  </span>
                  {onClearInspired && (
                    <button
                      type="button"
                      onClick={onClearInspired}
                      className="cursor-pointer font-semibold underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="order-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]"
                  >
                    Your Name *
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Priya Nair"
                    className="mt-1.5 w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] px-4 py-3 text-sm text-[#2B2620] placeholder:text-[#988F83] focus:border-[#C69C3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C69C3A]/20"
                  />
                </div>
                <div>
                  <label
                    htmlFor="order-contact"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]"
                  >
                    Phone / WhatsApp
                  </label>
                  <input
                    id="order-contact"
                    type="text"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    placeholder="+91 98765 43210 or @handle"
                    className="mt-1.5 w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] px-4 py-3 text-sm text-[#2B2620] placeholder:text-[#988F83] focus:border-[#C69C3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C69C3A]/20"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="order-address"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]"
                >
                  Delivery Address
                </label>
                <textarea
                  id="order-address"
                  rows={2}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="House / flat no., street, city, state & PIN code"
                  className="mt-1.5 w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] px-4 py-2.5 text-sm leading-relaxed text-[#2B2620] placeholder:text-[#988F83] focus:border-[#C69C3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C69C3A]/20"
                />
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="order-occasion"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]"
                  >
                    Occasion
                  </label>
                  <select
                    id="order-occasion"
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] px-4 py-3 text-sm text-[#2B2620] focus:border-[#C69C3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C69C3A]/20"
                  >
                    {OCCASIONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="order-size"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]"
                  >
                    Hoop Size
                  </label>
                  <select
                    id="order-size"
                    value={hoopSize}
                    onChange={(e) => setHoopSize(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] px-4 py-3 text-sm text-[#2B2620] focus:border-[#C69C3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C69C3A]/20"
                  >
                    {HOOP_SIZES.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-5">
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                  Preferred Thread Colors
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {PALETTE_CHIPS.map((chip) => {
                    const active = selectedColors.includes(chip.label);
                    return (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => toggleColor(chip.label)}
                        className={`cursor-pointer inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                          active
                            ? 'border-[#2F4838] bg-[#E9F0EB] text-[#2F4838] shadow-2xs'
                            : 'border-[#EAE0D2] bg-[#FAF6F0] text-[#655C52] hover:bg-[#F1E8DB]'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: chip.hex }}
                        />
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={extraColors}
                  onChange={(e) => setExtraColors(e.target.value)}
                  placeholder="Any other color shades or fabric preference (e.g., mustard yellow on navy)"
                  className="mt-2.5 w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] px-4 py-2.5 text-sm text-[#2B2620] placeholder:text-[#988F83] focus:border-[#C69C3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C69C3A]/20"
                />
              </div>

              <div className="mt-5">
                <label
                  htmlFor="order-message"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]"
                >
                  Your Message &amp; Personalization Details *
                </label>
                <textarea
                  id="order-message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share names, dates, flower or lotus ideas, or when you'd love the gift ready by..."
                  className="mt-1.5 w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] px-4 py-3 text-sm leading-relaxed text-[#2B2620] placeholder:text-[#988F83] focus:border-[#C69C3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C69C3A]/20"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="mt-4 rounded-2xl border border-[#C95A7A]/35 bg-[#F7E8ED] px-4 py-3 text-xs font-medium text-[#9E3A58]"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="cursor-pointer mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2F4838] px-6 py-3.5 text-sm font-semibold text-[#FAF6F0] shadow-sm transition hover:bg-[#3D5B47] disabled:cursor-not-allowed disabled:opacity-65"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Sending Your Request…' : 'Send Custom Hoop Inquiry'}
              </button>
            </form>
          )}
        </div>

        {/* Direct DM & Cozy Info Column */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          <div className="rounded-3xl border border-[#C95A7A]/25 bg-gradient-to-br from-[#F7E8ED] to-white p-6 hoop-card-shadow">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#C95A7A] shadow-xs">
              <Instagram className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-serif text-xl font-semibold text-[#1F2E4D]">
              Prefer to Chat on Instagram?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#655C52]">
              Browse recent stitching reels and send a direct message anytime with a
              screenshot of your favorite hoop.
            </p>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C95A7A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#B44A69]"
            >
              <Instagram className="h-4 w-4" />
              DM @{INSTAGRAM_HANDLE}
            </a>
          </div>

          <div className="rounded-3xl border border-[#2F4838]/20 bg-gradient-to-br from-[#E9F0EB] to-white p-6 hoop-card-shadow">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#2F4838] shadow-xs">
              <MessageCircle className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-serif text-xl font-semibold text-[#1F2E4D]">
              Chat on WhatsApp
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#655C52]">
              Quickly share color palette references, gift notes, or ask about current
              handmade slot availability.
            </p>
            <a
              href={buildWhatsAppUrl(
                `Hi Uma! I'd love to order a custom hand embroidery hoop (${hoopSize}).`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2F4838] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3D5B47]"
            >
              <MessageCircle className="h-4 w-4" />
              Start WhatsApp Chat
            </a>
          </div>

          <div className="rounded-3xl border border-[#EAE0D2] bg-white p-6">
            <h3 className="inline-flex items-center gap-2 font-serif text-lg font-semibold text-[#1F2E4D]">
              <Heart className="h-4 w-4 fill-[#C95A7A] text-[#C95A7A]" />A Little Note on
              Handmade Timing
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#655C52]">
              Each embroidery hoop takes anywhere from 5 to 14 days depending on floral
              detail and gold threadwork. Early requests for anniversaries and weddings
              ensure we have plenty of time to stitch every knot with care.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

