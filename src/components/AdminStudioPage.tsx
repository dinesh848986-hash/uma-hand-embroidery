import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Database,
  Inbox,
  LayoutGrid,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  deleteInquiry,
  fetchCustomInquiries,
  setDemoSessionActive,
  updateInquiryStatus,
} from '../lib/storage';
import {
  getSupabaseConfigStatus,
  isSupabaseConfigured,
  supabase,
} from '../lib/supabase';
import {
  HOOP_STATUSES,
  type CustomInquiry,
  type Hoop,
  type HoopStatus,
  type InquiryStatus,
} from '../types';
import { EncryptedVault } from './EncryptedVault';

type StudioTab = 'hoops' | 'tracker' | 'vault' | 'inquiries';

interface AdminStudioPageProps {
  hoops: Hoop[];
  isSignedIn: boolean;
  userEmail: string | null;
  onAuthChange: (signedIn: boolean, email: string | null) => void;
  onOpenNewHoop: () => void;
  onEditHoop: (hoop: Hoop) => void;
  onMoveHoopStatus: (hoop: Hoop, nextStatus: HoopStatus) => Promise<void>;
}

const STATUS_META: Record<HoopStatus, { pill: string; columnBorder: string; hint: string }> = {
  Idea: {
    pill: 'bg-[#F6EFE0] text-[#8E6B1E]',
    columnBorder: 'border-t-[#C69C3A]',
    hint: 'Color palettes & motif sketches',
  },
  Tracing: {
    pill: 'bg-[#EEF1F6] text-[#1F2E4D]',
    columnBorder: 'border-t-[#1F2E4D]',
    hint: 'Pattern transferred onto linen',
  },
  Stitching: {
    pill: 'bg-[#F7E8ED] text-[#A84362]',
    columnBorder: 'border-t-[#C95A7A]',
    hint: 'Active needlework on the hoop',
  },
  'Ready / Posted': {
    pill: 'bg-[#E9F0EB] text-[#2F4838]',
    columnBorder: 'border-t-[#2F4838]',
    hint: 'Finished, gifted, or on Instagram',
  },
};

const INQUIRY_STATUSES: InquiryStatus[] = ['New', 'Replied', 'Booked', 'Archived'];

export function AdminStudioPage({
  hoops,
  isSignedIn,
  userEmail,
  onAuthChange,
  onOpenNewHoop,
  onEditHoop,
  onMoveHoopStatus,
}: AdminStudioPageProps) {
  const [tab, setTab] = useState<StudioTab>('hoops');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [inquiries, setInquiries] = useState<CustomInquiry[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);
  const [vaultPrefill, setVaultPrefill] = useState<{
    title: string;
    clientName: string;
    phone: string;
    body: string;
  } | null>(null);

  useEffect(() => {
    if (!isSignedIn) return;
    setLoadingInquiries(true);
    fetchCustomInquiries()
      .then((data) => setInquiries(data))
      .catch(() => {})
      .finally(() => setLoadingInquiries(false));
  }, [isSignedIn, tab]);

  const handleSupabaseLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError(null);
    setAuthLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw new Error(error.message);
      onAuthChange(true, data.user?.email ?? email.trim());
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleDemoEnter = () => {
    setDemoSessionActive(true);
    onAuthChange(true, 'Preview Artist Mode');
  };

  const handleSignOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      setDemoSessionActive(false);
    }
    onAuthChange(false, null);
  };

  const handleInquiryStatus = async (id: string, status: InquiryStatus) => {
    await updateInquiryStatus(id, status);
    setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!window.confirm('Delete this custom inquiry?')) return;
    await deleteInquiry(id);
    setInquiries((prev) => prev.filter((i) => i.id !== id));
  };

  const sendInquiryToVault = (inq: CustomInquiry) => {
    setVaultPrefill({
      title: `${inq.occasion} — ${inq.name}`,
      clientName: inq.name,
      phone: inq.contact_info,
      body: `Hoop size: ${inq.hoop_size}\nPreferred colors: ${inq.preferred_colors}\n\nRequest:\n${inq.message}`,
    });
    setTab('vault');
  };

  if (!isSignedIn) {
    return (
      <div className="mx-auto max-w-md px-4 pt-12 sm:pt-20">
        <div className="rounded-[2rem] border border-[#EAE0D2] bg-white p-7 sm:p-9 hoop-card-shadow">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF1F6] text-[#1F2E4D]">
            <Lock className="h-6 w-6" />
          </span>
          <h1 className="mt-5 text-center font-serif text-3xl font-semibold text-[#1F2E4D]">
            Private Artist Studio
          </h1>
          <p className="mt-2 text-center text-sm leading-relaxed text-[#655C52]">
            {isSupabaseConfigured
              ? 'Sign in with your Supabase artist account to upload new hoop photos, track projects, and unlock your E2EE vault.'
              : 'Your cozy workspace for uploading hoop photos, tracking projects, and storing end-to-end encrypted private notes.'}
          </p>

          {isSupabaseConfigured ? (
            <form onSubmit={handleSupabaseLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                  Artist Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="uma@example.com"
                  className="mt-1 w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] px-4 py-3 text-sm focus:border-[#C69C3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C69C3A]/20"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1 w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] px-4 py-3 text-sm focus:border-[#C69C3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C69C3A]/20"
                />
              </div>
              {authError && (
                <p
                  role="alert"
                  className="rounded-xl bg-[#F7E8ED] px-3 py-2 text-xs font-medium text-[#9E3A58]"
                >
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={authLoading}
                className="cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1F2E4D] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#2B3D63] disabled:opacity-60"
              >
                {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                Sign In to Studio
              </button>
            </form>
          ) : (
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-[#C69C3A]/35 bg-[#F6EFE0] p-4 text-left text-xs leading-relaxed text-[#6B5014]">
                <p className="inline-flex items-center gap-1.5 font-semibold text-[#8E6B1E]">
                  <Database className="h-3.5 w-3.5" />
                  Local Gift Preview Mode
                </p>
                <p className="mt-1">
                  Supabase keys aren’t configured yet for this build. You can explore the
                  full Studio — including photo uploads, project tracker, and real Web
                  Crypto E2EE vault encryption — right in this browser.
                </p>
                {(() => {
                  const status = getSupabaseConfigStatus();
                  return (
                    <ul className="mt-2.5 space-y-0.5 rounded-xl bg-white/70 px-3 py-2 text-[11px] text-[#4F473E]">
                      <li>
                        Supabase URL found:{' '}
                        <strong>{status.hasUrl ? 'Yes' : 'No (missing)'}</strong>
                      </li>
                      <li>
                        URL format valid (https://):{' '}
                        <strong>{status.hasValidUrl ? 'Yes' : 'No'}</strong>
                      </li>
                      <li>
                        Supabase Key found:{' '}
                        <strong>{status.hasKey ? 'Yes' : 'No (missing)'}</strong>
                      </li>
                    </ul>
                  );
                })()}
              </div>
              <button
                type="button"
                onClick={handleDemoEnter}
                className="cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2F4838] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3D5B47]"
              >
                <Sparkles className="h-4 w-4 text-[#E6C572]" />
                Open Artist Studio Preview
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: StudioTab; label: string; icon: typeof Camera; badge?: number }> = [
    { id: 'hoops', label: 'Hoops & Upload', icon: Camera, badge: hoops.length },
    { id: 'tracker', label: 'Project Tracker', icon: LayoutGrid },
    { id: 'vault', label: 'E2EE Vault', icon: ShieldCheck },
    {
      id: 'inquiries',
      label: 'Orders',
      icon: Inbox,
      badge: inquiries.filter((i) => i.status === 'New').length || undefined,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F0EB] px-3 py-1 text-[11px] font-semibold text-[#2F4838]">
              <span className="h-2 w-2 rounded-full bg-[#2F4838]" />
              {isSupabaseConfigured ? 'Connected to Supabase' : 'Local Gift Preview Mode'}
            </span>
            {userEmail && (
              <span className="text-xs text-[#655C52]">{userEmail}</span>
            )}
          </div>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1F2E4D] sm:text-4xl">
            Uma’s Private Studio
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenNewHoop}
            className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#2F4838] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3D5B47]"
          >
            <Plus className="h-4 w-4" />
            Upload Hoop Photo
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#EAE0D2] bg-white px-4 py-3 text-xs font-semibold text-[#655C52] transition hover:bg-[#F1E8DB] hover:text-[#1F2E4D]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Studio Tabs */}
      <div className="mt-7 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`cursor-pointer inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-all ${
                active
                  ? 'bg-[#1F2E4D] text-white shadow-sm'
                  : 'border border-[#EAE0D2] bg-white text-[#2B2620] hover:bg-[#F1E8DB]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                    active ? 'bg-white/20 text-white' : 'bg-[#F7E8ED] text-[#C95A7A]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-7">
        {/* 1. Hoops & Quick Mobile Upload */}
        {tab === 'hoops' && (
          <div className="space-y-6">
            <button
              type="button"
              onClick={onOpenNewHoop}
              className="cursor-pointer flex w-full flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#C69C3A]/50 bg-white px-6 py-8 text-center transition hover:border-[#2F4838] hover:bg-[#FDFBF7]"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E9F0EB] text-[#2F4838]">
                <Camera className="h-5.5 w-5.5" />
              </span>
              <span className="mt-3 font-serif text-xl font-semibold text-[#1F2E4D]">
                Snap or Upload a New Hoop from Your Phone
              </span>
              <span className="mt-1 text-xs text-[#655C52]">
                Add thread color notes, hoop size, fabric base, and an optional Instagram
                Reel link
              </span>
            </button>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {hoops.map((hoop) => (
                <div
                  key={hoop.id}
                  className="flex gap-3.5 rounded-3xl border border-[#EAE0D2] bg-white p-3.5 hoop-card-shadow"
                >
                  <img
                    src={hoop.image_url}
                    alt={hoop.title}
                    className="h-24 w-24 shrink-0 rounded-2xl object-cover bg-[#F1E8DB]"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span
                      className={`w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold ${STATUS_META[hoop.status].pill}`}
                    >
                      {hoop.status}
                    </span>
                    <h3 className="mt-1.5 truncate font-serif text-base font-semibold text-[#1F2E4D]">
                      {hoop.title}
                    </h3>
                    <p className="truncate text-[11px] text-[#655C52]">
                      {hoop.hoop_size}
                    </p>
                    <button
                      type="button"
                      onClick={() => onEditHoop(hoop)}
                      className="cursor-pointer mt-auto w-fit rounded-full border border-[#EAE0D2] px-3 py-1 text-[11px] font-semibold text-[#2F4838] transition hover:bg-[#E9F0EB]"
                    >
                      Edit Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. Project Tracker: Idea → Tracing → Stitching → Ready / Posted */}
        {tab === 'tracker' && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {HOOP_STATUSES.map((status, statusIdx) => {
              const items = hoops.filter((h) => h.status === status);
              const meta = STATUS_META[status];
              return (
                <div
                  key={status}
                  className={`flex flex-col rounded-3xl border border-[#EAE0D2] border-t-4 ${meta.columnBorder} bg-white/85 p-4 hoop-card-shadow`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-serif text-lg font-semibold text-[#1F2E4D]">
                      {status}
                    </h2>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.pill}`}>
                      {items.length}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#655C52]">{meta.hint}</p>

                  <div className="mt-4 flex flex-1 flex-col gap-3">
                    {items.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-[#EAE0D2] px-3 py-6 text-center text-xs text-[#8E8478]">
                        No hoops here yet
                      </div>
                    ) : (
                      items.map((hoop) => (
                        <div
                          key={hoop.id}
                          className="rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] p-3"
                        >
                          <div className="flex items-center gap-2.5">
                            <img
                              src={hoop.image_url}
                              alt={hoop.title}
                              className="h-12 w-12 shrink-0 rounded-xl object-cover"
                            />
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => onEditHoop(hoop)}
                                className="cursor-pointer block max-w-full truncate text-left font-serif text-sm font-semibold text-[#1F2E4D] hover:text-[#2F4838]"
                              >
                                {hoop.title}
                              </button>
                              <p className="truncate text-[11px] text-[#655C52]">
                                {hoop.hoop_size}
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2">
                            {statusIdx > 0 ? (
                              <button
                                type="button"
                                onClick={() =>
                                  onMoveHoopStatus(hoop, HOOP_STATUSES[statusIdx - 1])
                                }
                                className="cursor-pointer inline-flex items-center gap-1 rounded-full border border-[#EAE0D2] bg-white px-2.5 py-1 text-[11px] font-medium text-[#655C52] hover:bg-[#F1E8DB]"
                              >
                                <ArrowLeft className="h-3 w-3" />
                                Back
                              </button>
                            ) : (
                              <span />
                            )}

                            {statusIdx < HOOP_STATUSES.length - 1 ? (
                              <button
                                type="button"
                                onClick={() =>
                                  onMoveHoopStatus(hoop, HOOP_STATUSES[statusIdx + 1])
                                }
                                className="cursor-pointer inline-flex items-center gap-1 rounded-full bg-[#2F4838] px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-[#3D5B47]"
                              >
                                Move to {HOOP_STATUSES[statusIdx + 1].split(' ')[0]}
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            ) : (
                              <span className="text-[11px] font-medium text-[#2F4838]">
                                Complete
                              </span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 3. End-to-End Encrypted Private Notes Vault */}
        {tab === 'vault' && (
          <EncryptedVault
            prefillDraft={vaultPrefill}
            onClearPrefill={() => setVaultPrefill(null)}
          />
        )}

        {/* 4. Custom Order Inquiries */}
        {tab === 'inquiries' && (
          <div className="space-y-4">
            {loadingInquiries ? (
              <div className="flex items-center justify-center rounded-3xl border border-[#EAE0D2] bg-white py-12 text-sm text-[#655C52]">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#C69C3A]" />
                Loading custom order requests…
              </div>
            ) : inquiries.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#C69C3A]/45 bg-white/80 px-6 py-14 text-center">
                <Mail className="mx-auto h-7 w-7 text-[#C69C3A]" />
                <p className="mt-3 font-serif text-xl font-semibold text-[#1F2E4D]">
                  No custom inquiries yet
                </p>
                <p className="mt-1 text-sm text-[#655C52]">
                  Requests submitted on the Custom Order page will appear right here.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="flex flex-col rounded-3xl border border-[#EAE0D2] bg-white p-5 hoop-card-shadow"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="rounded-full bg-[#F7E8ED] px-2.5 py-0.5 text-[11px] font-semibold text-[#C95A7A]">
                          {inq.occasion}
                        </span>
                        <h3 className="mt-2 font-serif text-xl font-semibold text-[#1F2E4D]">
                          {inq.name}
                        </h3>
                        {inq.contact_info && (
                          <p className="text-xs font-medium text-[#2F4838]">
                            {inq.contact_info}
                          </p>
                        )}
                      </div>
                      <select
                        value={inq.status}
                        onChange={(e) =>
                          handleInquiryStatus(inq.id, e.target.value as InquiryStatus)
                        }
                        aria-label={`Status for ${inq.name}`}
                        className="rounded-full border border-[#EAE0D2] bg-[#FAF6F0] px-3 py-1 text-xs font-medium text-[#1F2E4D] focus:border-[#C69C3A] focus:outline-none"
                      >
                        {INQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-[#655C52]">
                      <span className="rounded-full bg-[#FAF6F0] px-2.5 py-1">
                        {inq.hoop_size}
                      </span>
                      {inq.preferred_colors && (
                        <span className="rounded-full bg-[#FAF6F0] px-2.5 py-1">
                          {inq.preferred_colors}
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#4F473E]">
                      {inq.message}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                      <button
                        type="button"
                        onClick={() => sendInquiryToVault(inq)}
                        className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#1F2E4D]/25 bg-[#EEF1F6] px-3.5 py-1.5 text-xs font-semibold text-[#1F2E4D] transition hover:bg-[#1F2E4D] hover:text-white"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Save Private Copy to Vault
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteInquiry(inq.id)}
                        className="cursor-pointer inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#EAE0D2] text-[#C95A7A] hover:bg-[#F7E8ED]"
                        aria-label={`Delete inquiry from ${inq.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

