import {
  Camera,
  Eye,
  EyeOff,
  ExternalLink,
  Inbox,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { hashPassword, verifyPassword } from '../lib/crypto';
import { formatHoopPrice } from '../lib/instagram';
import {
  deleteInquiry,
  fetchCustomInquiries,
  getStoredAdminPasswordHash,
  setLocalAdminSessionActive,
  setStoredAdminPasswordHash,
  updateInquiryStatus,
} from '../lib/storage';
import {
  isSupabaseConfigured,
  supabase,
} from '../lib/supabase';
import {
  INQUIRY_STATUSES,
  type CustomInquiry,
  type Hoop,
  type InquiryStatus,
} from '../types';
import { EncryptedVault } from './EncryptedVault';

type AdminTab = 'orders' | 'gallery' | 'notes';

interface AdminStudioPageProps {
  hoops: Hoop[];
  isSignedIn: boolean;
  userEmail: string | null;
  onAuthChange: (signedIn: boolean, email: string | null) => void;
  onOpenNewHoop: () => void;
  onEditHoop: (hoop: Hoop) => void;
  onDeleteHoop: (id: string) => Promise<void>;
  onRestoreDefaults: () => Promise<void>;
}

const ORDER_STATUS_STYLE: Record<InquiryStatus, string> = {
  New: 'bg-[#F7E8ED] text-[#A83E5F] border-[#C95A7A]/30',
  'In Progress': 'bg-[#F6EFE0] text-[#8E6B1E] border-[#C69C3A]/35',
  Completed: 'bg-[#E9F0EB] text-[#2F4838] border-[#2F4838]/30',
};

function buildDirectWhatsAppLink(contact: string, customerName: string): string | null {
  const digits = contact.replace(/[^\d]/g, '');
  if (digits.length < 8) return null;
  const text = encodeURIComponent(
    `Hi ${customerName}! Thanks for reaching out to Uma Hand Embroidery about your custom hoop order.`,
  );
  return `https://wa.me/${digits}?text=${text}`;
}

export function AdminStudioPage({
  hoops,
  isSignedIn,
  userEmail,
  onAuthChange,
  onOpenNewHoop,
  onEditHoop,
  onDeleteHoop,
  onRestoreDefaults,
}: AdminStudioPageProps) {
  const [tab, setTab] = useState<AdminTab>('orders');

  // Supabase Auth form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // Local PBKDF2-SHA256 password auth (used only when Supabase is not configured)
  const [hasLocalPassword, setHasLocalPassword] = useState<boolean>(() =>
    Boolean(getStoredAdminPasswordHash()),
  );
  const [localPasswordInput, setLocalPasswordInput] = useState('');
  const [localConfirmInput, setLocalConfirmInput] = useState('');
  const [showLocalPassword, setShowLocalPassword] = useState(false);

  // Change password drawer (local mode only)
  const [changePwOpen, setChangePwOpen] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmNewPw, setConfirmNewPw] = useState('');
  const [pwChangeMsg, setPwChangeMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pwChanging, setPwChanging] = useState(false);

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Orders & Addresses state
  const [inquiries, setInquiries] = useState<CustomInquiry[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  // Gallery delete/restore state
  const [deletingHoopId, setDeletingHoopId] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);

  // Optional handoff from Orders -> Encrypted Notes
  const [vaultPrefill, setVaultPrefill] = useState<{
    title: string;
    clientName: string;
    phone: string;
    body: string;
  } | null>(null);

  useEffect(() => {
    if (!isSignedIn) return;
    setLoadingInquiries(true);
    setOrdersError(null);
    fetchCustomInquiries()
      .then((data) => setInquiries(data))
      .catch((err) => {
        setOrdersError(err instanceof Error ? err.message : 'Unable to load orders.');
      })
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

  const handleLocalSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (localPasswordInput.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (localPasswordInput !== localConfirmInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const record = await hashPassword(localPasswordInput);
      setStoredAdminPasswordHash(record);
      setHasLocalPassword(true);
      setLocalPasswordInput('');
      setLocalConfirmInput('');
      onAuthChange(true, 'Local Admin');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not save password.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLocalLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const stored = getStoredAdminPasswordHash();
    if (!stored) {
      setHasLocalPassword(false);
      return;
    }
    setAuthLoading(true);
    try {
      const ok = await verifyPassword(localPasswordInput, stored);
      if (!ok) {
        setAuthError('Incorrect password. Please try again.');
        return;
      }
      setLocalPasswordInput('');
      onAuthChange(true, 'Local Admin');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleChangeLocalPassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwChangeMsg(null);
    const stored = getStoredAdminPasswordHash();
    if (!stored) return;
    if (newPw.length < 6) {
      setPwChangeMsg({ type: 'err', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPw !== confirmNewPw) {
      setPwChangeMsg({ type: 'err', text: 'New passwords do not match.' });
      return;
    }
    setPwChanging(true);
    try {
      const ok = await verifyPassword(currentPw, stored);
      if (!ok) {
        setPwChangeMsg({ type: 'err', text: 'Current password is incorrect.' });
        return;
      }
      const next = await hashPassword(newPw);
      setStoredAdminPasswordHash(next);
      setCurrentPw('');
      setNewPw('');
      setConfirmNewPw('');
      setPwChangeMsg({ type: 'ok', text: 'Admin password updated securely.' });
    } catch (err) {
      setPwChangeMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not update password.',
      });
    } finally {
      setPwChanging(false);
    }
  };

  const handleSignOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      setLocalAdminSessionActive(false);
    }
    onAuthChange(false, null);
  };

  const handleInquiryStatus = async (id: string, status: InquiryStatus) => {
    setOrdersError(null);
    try {
      await updateInquiryStatus(id, status);
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : 'Could not update order status.');
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!window.confirm('Delete this order submission?')) return;
    setOrdersError(null);
    try {
      await deleteInquiry(id);
      setInquiries((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : 'Could not delete order.');
    }
  };

  const handleDeleteHoopClick = async (hoop: Hoop) => {
    if (!window.confirm(`Delete "${hoop.title}" from the gallery?`)) return;
    setDeletingHoopId(hoop.id);
    try {
      await onDeleteHoop(hoop.id);
    } finally {
      setDeletingHoopId(null);
    }
  };

  const handleRestoreDefaultsClick = async () => {
    setRestoring(true);
    try {
      await onRestoreDefaults();
    } finally {
      setRestoring(false);
    }
  };

  const sendInquiryToNotes = (inq: CustomInquiry) => {
    setVaultPrefill({
      title: `${inq.occasion} — ${inq.name}`,
      clientName: inq.name,
      phone: inq.contact_info,
      body: `Hoop size: ${inq.hoop_size}\nPreferred colors: ${inq.preferred_colors}${inq.delivery_address ? `\nDelivery address: ${inq.delivery_address}` : ''}\n\nMessage:\n${inq.message}`,
    });
    setTab('notes');
  };

  if (!isSignedIn) {
    return (
      <div className="mx-auto max-w-md px-4 pt-12 sm:pt-20">
        <div className="rounded-[2rem] border border-[#EAE0D2] bg-white p-7 sm:p-9 hoop-card-shadow">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF1F6] text-[#1F2E4D]">
            <Lock className="h-6 w-6" />
          </span>
          <h1 className="mt-5 text-center font-serif text-3xl font-semibold text-[#1F2E4D]">
            Admin Panel
          </h1>
          <p className="mt-2 text-center text-sm leading-relaxed text-[#655C52]">
            {isSupabaseConfigured
              ? 'Sign in with your Supabase admin account to manage orders, gallery photos, and encrypted notes.'
              : hasLocalPassword
                ? 'Enter your private admin password to unlock this panel.'
                : 'Create your own private admin password. It is hashed with PBKDF2-SHA256 before saving — never stored in plain text.'}
          </p>

          {isSupabaseConfigured ? (
            <form onSubmit={handleSupabaseLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="uma@example.com"
                  className="mt-1 w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] px-4 py-3 text-sm focus:border-[#C69C3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C69C3A]/20"
                />
              </div>
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]"
                >
                  Password
                </label>
                <input
                  id="admin-password"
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
                Sign In
              </button>
            </form>
          ) : !hasLocalPassword ? (
            <form onSubmit={handleLocalSetup} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-new-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]"
                >
                  Create Admin Password
                </label>
                <div className="relative mt-1">
                  <input
                    id="admin-new-password"
                    type={showLocalPassword ? 'text' : 'password'}
                    required
                    autoFocus
                    minLength={6}
                    value={localPasswordInput}
                    onChange={(e) => setLocalPasswordInput(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] py-3 pl-4 pr-11 text-sm focus:border-[#C69C3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C69C3A]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLocalPassword((p) => !p)}
                    className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#655C52] hover:bg-[#EAE0D2]"
                    aria-label={showLocalPassword ? 'Hide password' : 'Show password'}
                  >
                    {showLocalPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-confirm-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-confirm-password"
                  type={showLocalPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={localConfirmInput}
                  onChange={(e) => setLocalConfirmInput(e.target.value)}
                  placeholder="Re-enter your password"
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
                className="cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2F4838] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3D5B47] disabled:opacity-60"
              >
                {authLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <KeyRound className="h-4 w-4" />
                )}
                Save Password &amp; Unlock
              </button>
            </form>
          ) : (
            <form onSubmit={handleLocalLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-local-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]"
                >
                  Admin Password
                </label>
                <div className="relative mt-1">
                  <input
                    id="admin-local-password"
                    type={showLocalPassword ? 'text' : 'password'}
                    required
                    autoFocus
                    value={localPasswordInput}
                    onChange={(e) => setLocalPasswordInput(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] py-3 pl-4 pr-11 text-sm focus:border-[#C69C3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C69C3A]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLocalPassword((p) => !p)}
                    className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#655C52] hover:bg-[#EAE0D2]"
                    aria-label={showLocalPassword ? 'Hide password' : 'Show password'}
                  >
                    {showLocalPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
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
                className="cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2F4838] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3D5B47] disabled:opacity-60"
              >
                {authLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                Unlock Admin Panel
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const newOrdersCount = inquiries.filter((i) => i.status === 'New').length;

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof Inbox; badge?: number }> = [
    {
      id: 'orders',
      label: 'Orders & Addresses',
      icon: Inbox,
      badge: newOrdersCount || undefined,
    },
    {
      id: 'gallery',
      label: 'Manage Gallery',
      icon: Camera,
      badge: hoops.length,
    },
    {
      id: 'notes',
      label: 'Encrypted Notes',
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
                isSupabaseConfigured
                  ? 'bg-[#E9F0EB] text-[#2F4838]'
                  : 'bg-[#EEF1F6] text-[#1F2E4D]'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isSupabaseConfigured ? 'bg-[#2F4838]' : 'bg-[#C69C3A]'
                }`}
              />
              {isSupabaseConfigured ? 'Supabase Connected' : 'Local Browser Storage'}
            </span>
            {userEmail && <span className="text-xs text-[#655C52]">{userEmail}</span>}
          </div>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1F2E4D] sm:text-4xl">
            Admin Panel
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenNewHoop}
            className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#2F4838] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3D5B47]"
          >
            <Plus className="h-4 w-4" />
            Add Hoop Photo
          </button>
          {!isSupabaseConfigured && (
            <button
              type="button"
              onClick={() => {
                setChangePwOpen((prev) => !prev);
                setPwChangeMsg(null);
              }}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#EAE0D2] bg-white px-4 py-3 text-xs font-semibold text-[#1F2E4D] transition hover:bg-[#EEF1F6]"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Change Password
            </button>
          )}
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

      {changePwOpen && !isSupabaseConfigured && (
        <form
          onSubmit={handleChangeLocalPassword}
          className="mt-5 grid gap-3 rounded-3xl border border-[#EAE0D2] bg-white p-5 sm:grid-cols-4 sm:items-end hoop-card-shadow"
        >
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#655C52]">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#EAE0D2] bg-[#FAF6F0] px-3 py-2 text-xs focus:border-[#C69C3A] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#655C52]">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#EAE0D2] bg-[#FAF6F0] px-3 py-2 text-xs focus:border-[#C69C3A] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#655C52]">
              Confirm New
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmNewPw}
              onChange={(e) => setConfirmNewPw(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#EAE0D2] bg-[#FAF6F0] px-3 py-2 text-xs focus:border-[#C69C3A] focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={pwChanging}
            className="cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1F2E4D] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2B3D63] disabled:opacity-60"
          >
            {pwChanging && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Update Password
          </button>
          {pwChangeMsg && (
            <p
              className={`sm:col-span-4 rounded-xl px-3 py-2 text-xs font-medium ${
                pwChangeMsg.type === 'ok'
                  ? 'bg-[#E9F0EB] text-[#2F4838]'
                  : 'bg-[#F7E8ED] text-[#9E3A58]'
              }`}
            >
              {pwChangeMsg.text}
            </p>
          )}
        </form>
      )}

      {/* 3 Simple Tabs */}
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
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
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
        {/* Tab 1: Orders & Addresses */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {ordersError && (
              <p
                role="alert"
                className="rounded-2xl border border-[#C95A7A]/35 bg-[#F7E8ED] px-4 py-3 text-xs font-medium text-[#9E3A58]"
              >
                {ordersError}
              </p>
            )}

            {loadingInquiries ? (
              <div className="flex items-center justify-center rounded-3xl border border-[#EAE0D2] bg-white py-12 text-sm text-[#655C52]">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#C69C3A]" />
                Loading orders…
              </div>
            ) : inquiries.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#C69C3A]/45 bg-white/80 px-6 py-14 text-center">
                <Mail className="mx-auto h-7 w-7 text-[#C69C3A]" />
                <p className="mt-3 font-serif text-xl font-semibold text-[#1F2E4D]">
                  No custom orders yet
                </p>
                <p className="mt-1 text-sm text-[#655C52]">
                  Orders submitted from the Custom Order page will appear here with full
                  delivery addresses.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {inquiries.map((inq) => {
                  const waLink = buildDirectWhatsAppLink(inq.contact_info, inq.name);
                  return (
                    <div
                      key={inq.id}
                      className="flex flex-col rounded-3xl border border-[#EAE0D2] bg-white p-5 hoop-card-shadow"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className="rounded-full bg-[#F7E8ED] px-2.5 py-0.5 text-[11px] font-semibold text-[#C95A7A]">
                            {inq.occasion}
                          </span>
                          <h3 className="mt-2 font-serif text-xl font-semibold text-[#1F2E4D]">
                            {inq.name}
                          </h3>
                          <p className="mt-0.5 text-[11px] text-[#8E8478]">
                            {new Date(inq.created_at).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </p>
                        </div>

                        <select
                          value={inq.status}
                          onChange={(e) =>
                            handleInquiryStatus(inq.id, e.target.value as InquiryStatus)
                          }
                          aria-label={`Status for ${inq.name}`}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold focus:outline-none ${ORDER_STATUS_STYLE[inq.status]}`}
                        >
                          {INQUIRY_STATUSES.map((s) => (
                            <option key={s} value={s} className="bg-white text-[#1F2E4D]">
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="mt-4 space-y-2 rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] p-3.5 text-xs">
                        <div className="flex items-start gap-2 text-[#2B2620]">
                          <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2F4838]" />
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold">Phone / WhatsApp:</span>
                            <span>{inq.contact_info || 'Not provided'}</span>
                            {waLink && (
                              <a
                                href={waLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-full bg-[#E9F0EB] px-2 py-0.5 text-[10px] font-semibold text-[#2F4838] hover:bg-[#2F4838] hover:text-white"
                              >
                                <MessageCircle className="h-2.5 w-2.5" />
                                Chat
                              </a>
                            )}
                          </div>
                        </div>

                        <div className="flex items-start gap-2 text-[#2B2620]">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C95A7A]" />
                          <div>
                            <span className="font-semibold">Delivery Address:</span>{' '}
                            <span className="whitespace-pre-wrap text-[#4F473E]">
                              {inq.delivery_address || 'Not provided yet'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-[#655C52]">
                        <span className="rounded-full bg-[#EEF1F6] px-2.5 py-1 font-medium text-[#1F2E4D]">
                          {inq.hoop_size}
                        </span>
                        {inq.preferred_colors && (
                          <span className="rounded-full bg-[#F6EFE0] px-2.5 py-1 text-[#6B5014]">
                            {inq.preferred_colors}
                          </span>
                        )}
                      </div>

                      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#4F473E]">
                        {inq.message}
                      </p>

                      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                        <button
                          type="button"
                          onClick={() => sendInquiryToNotes(inq)}
                          className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#1F2E4D]/25 bg-[#EEF1F6] px-3.5 py-1.5 text-xs font-semibold text-[#1F2E4D] transition hover:bg-[#1F2E4D] hover:text-white"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Copy to Notes
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteInquiry(inq.id)}
                          className="cursor-pointer inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#EAE0D2] text-[#C95A7A] hover:bg-[#F7E8ED]"
                          aria-label={`Delete order from ${inq.name}`}
                          title="Delete order"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Manage Gallery (Add / Edit / Delete ALL hoops including defaults) */}
        {tab === 'gallery' && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-3 rounded-3xl border border-[#EAE0D2] bg-white p-5 sm:flex-row sm:items-center hoop-card-shadow">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#1F2E4D]">
                  All Gallery Hoops ({hoops.length})
                </h2>
                <p className="mt-0.5 text-xs text-[#655C52]">
                  Edit details, swap photos, or delete any hoop — including default sample
                  images. Changes update the public Hoop Gallery immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenNewHoop}
                className="cursor-pointer inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#2F4838] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3D5B47]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add New Hoop
              </button>
            </div>

            {hoops.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#C69C3A]/45 bg-white/80 px-6 py-14 text-center">
                <Camera className="mx-auto h-7 w-7 text-[#C69C3A]" />
                <p className="mt-3 font-serif text-xl font-semibold text-[#1F2E4D]">
                  Your gallery is empty
                </p>
                <p className="mt-1 text-sm text-[#655C52]">
                  Upload your own hoop photos or optionally restore the starter samples.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={onOpenNewHoop}
                    className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#2F4838] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#3D5B47]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Upload First Photo
                  </button>
                  <button
                    type="button"
                    disabled={restoring}
                    onClick={handleRestoreDefaultsClick}
                    className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-[#EAE0D2] bg-white px-5 py-2.5 text-xs font-semibold text-[#1F2E4D] hover:bg-[#F1E8DB] disabled:opacity-60"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {restoring ? 'Loading Samples…' : 'Load Sample Hoops'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {hoops.map((hoop) => (
                  <div
                    key={hoop.id}
                    className="flex flex-col overflow-hidden rounded-3xl border border-[#EAE0D2] bg-white hoop-card-shadow"
                  >
                    <div className="flex gap-3.5 p-4">
                      <img
                        src={hoop.image_url}
                        alt={hoop.title}
                        className="h-24 w-24 shrink-0 rounded-2xl bg-[#F1E8DB] object-cover"
                      />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="w-fit rounded-full bg-[#F7E8ED] px-2.5 py-0.5 text-[10px] font-semibold text-[#A83E5F]">
                          {hoop.category}
                        </span>
                        <h3 className="mt-1.5 line-clamp-2 font-serif text-base font-semibold leading-snug text-[#1F2E4D]">
                          {hoop.title}
                        </h3>
                        <p className="mt-1 truncate text-[11px] text-[#655C52]">
                          {hoop.hoop_size}
                          {formatHoopPrice(hoop.price) ? ` · ${formatHoopPrice(hoop.price)}` : ''}
                        </p>
                        {hoop.instagram_reel_url && (
                          <a
                            href={hoop.instagram_reel_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex w-fit items-center gap-1 text-[11px] font-medium text-[#1F2E4D] hover:underline"
                          >
                            Reel Link
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="mt-auto flex items-center gap-2 border-t border-[#EAE0D2] bg-[#FAF6F0]/70 px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onEditHoop(hoop)}
                        className="cursor-pointer inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#1F2E4D]/25 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1F2E4D] transition hover:bg-[#1F2E4D] hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={deletingHoopId === hoop.id}
                        onClick={() => handleDeleteHoopClick(hoop)}
                        className="cursor-pointer inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#C95A7A]/35 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#C95A7A] transition hover:bg-[#C95A7A] hover:text-white disabled:opacity-60"
                      >
                        {deletingHoopId === hoop.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Encrypted Notes */}
        {tab === 'notes' && (
          <EncryptedVault
            prefillDraft={vaultPrefill}
            onClearPrefill={() => setVaultPrefill(null)}
          />
        )}
      </div>
    </div>
  );
}
