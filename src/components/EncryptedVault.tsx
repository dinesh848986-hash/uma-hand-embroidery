import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
  Unlock,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  decryptJsonPayload,
  encryptJsonPayload,
  getCryptoSpecSummary,
} from '../lib/crypto';
import {
  deleteEncryptedNote,
  fetchEncryptedNotes,
  insertEncryptedNote,
  updateEncryptedNote,
} from '../lib/storage';
import type { DecryptedNote, EncryptedNoteRow, NotePayload } from '../types';

const NOTE_TAGS: NotePayload['tag'][] = [
  'Client Order',
  'Gift Message',
  'Phone / Contact',
  'Design Idea',
  'Personal',
];

interface EncryptedVaultProps {
  prefillDraft?: { title: string; clientName: string; phone: string; body: string } | null;
  onClearPrefill?: () => void;
}

export function EncryptedVault({ prefillDraft, onClearPrefill }: EncryptedVaultProps) {
  const [passphraseInput, setPassphraseInput] = useState('');
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [unlockedPassphrase, setUnlockedPassphrase] = useState<string | null>(null);

  const [rows, setRows] = useState<EncryptedNoteRow[]>([]);
  const [decryptedNotes, setDecryptedNotes] = useState<DecryptedNote[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Composer state
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteTag, setNoteTag] = useState<NotePayload['tag']>('Client Order');
  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [saving, setSaving] = useState(false);

  // Raw ciphertext inspector toggle per note id
  const [expandedCipherId, setExpandedCipherId] = useState<string | null>(null);

  const loadAndDecrypt = useCallback(async (passphrase: string) => {
    setLoading(true);
    setError(null);
    try {
      const fetched = await fetchEncryptedNotes();
      setRows(fetched);

      const results: DecryptedNote[] = await Promise.all(
        fetched.map(async (row) => {
          try {
            const payload = await decryptJsonPayload<NotePayload>(
              { ciphertext: row.ciphertext, iv: row.iv, salt: row.salt },
              passphrase,
            );
            return { row, payload };
          } catch {
            return {
              row,
              payload: null,
              error: 'Encrypted with a different passphrase',
            };
          }
        }),
      );
      setDecryptedNotes(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load vault notes.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load count preview even while locked (only unreadable metadata rows)
  useEffect(() => {
    if (unlockedPassphrase) return;
    fetchEncryptedNotes()
      .then((fetched) => setRows(fetched))
      .catch(() => {});
  }, [unlockedPassphrase]);

  // Apply prefilled inquiry draft when moving private client details into vault
  useEffect(() => {
    if (!prefillDraft) return;
    setEditingId(null);
    setNoteTitle(prefillDraft.title);
    setNoteTag('Client Order');
    setClientName(prefillDraft.clientName);
    setPhone(prefillDraft.phone);
    setNoteBody(prefillDraft.body);
    setComposerOpen(true);
    onClearPrefill?.();
  }, [prefillDraft, onClearPrefill]);

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = passphraseInput.trim();
    if (cleaned.length < 4) {
      setError('Please enter a vault passphrase (at least 4 characters).');
      return;
    }
    setUnlockedPassphrase(cleaned);
    setPassphraseInput('');
    await loadAndDecrypt(cleaned);
  };

  const handleLock = () => {
    setUnlockedPassphrase(null);
    setDecryptedNotes([]);
    setExpandedCipherId(null);
    setComposerOpen(false);
    setEditingId(null);
  };

  const openNewNote = () => {
    setEditingId(null);
    setNoteTitle('');
    setNoteTag('Client Order');
    setClientName('');
    setPhone('');
    setNoteBody('');
    setComposerOpen(true);
  };

  const openEditNote = (item: DecryptedNote) => {
    if (!item.payload) return;
    setEditingId(item.row.id);
    setNoteTitle(item.payload.title);
    setNoteTag(item.payload.tag);
    setClientName(item.payload.clientName || '');
    setPhone(item.payload.phone || '');
    setNoteBody(item.payload.body);
    setComposerOpen(true);
  };

  const handleSaveNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!unlockedPassphrase) return;
    if (!noteTitle.trim() && !noteBody.trim()) {
      setError('Please write a title or note before encrypting.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload: NotePayload = {
        title: noteTitle.trim() || 'Untitled Private Note',
        tag: noteTag,
        clientName: clientName.trim() || undefined,
        phone: phone.trim() || undefined,
        body: noteBody.trim(),
        updatedAt: new Date().toISOString(),
      };

      // Encrypt completely inside the browser BEFORE saving to Supabase/localStorage.
      const blob = await encryptJsonPayload(payload, unlockedPassphrase);

      if (editingId) {
        await updateEncryptedNote(editingId, blob);
      } else {
        await insertEncryptedNote(blob);
      }

      setComposerOpen(false);
      setEditingId(null);
      setNoteTitle('');
      setClientName('');
      setPhone('');
      setNoteBody('');
      await loadAndDecrypt(unlockedPassphrase);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Encryption failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNote = async (id: string) => {
    if (!unlockedPassphrase) return;
    if (!window.confirm('Permanently delete this encrypted note?')) return;
    try {
      await deleteEncryptedNote(id);
      await loadAndDecrypt(unlockedPassphrase);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete note.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Zero-Knowledge Security Banner */}
      <div className="rounded-3xl border border-[#1F2E4D]/20 bg-gradient-to-br from-[#1F2E4D] to-[#2B3D63] p-6 text-[#FAF6F0] hoop-card-shadow">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#C69C3A]/20 text-[#E6C572]">
              <ShieldCheck className="h-5.5 w-5.5" />
            </span>
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-semibold">
                Private Notes Vault (E2EE)
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#D8DEE9]">
                Client phone numbers, addresses, and personal gift messages are encrypted
                inside your browser <strong>before</strong> saving to Supabase. Only{' '}
                <code className="rounded bg-white/10 px-1 py-0.5 text-[11px]">ciphertext</code>,{' '}
                <code className="rounded bg-white/10 px-1 py-0.5 text-[11px]">iv</code>, and{' '}
                <code className="rounded bg-white/10 px-1 py-0.5 text-[11px]">salt</code> ever
                leave this device.
              </p>
              <p className="mt-2 text-[11px] text-[#E6C572]">{getCryptoSpecSummary()}</p>
            </div>
          </div>

          {unlockedPassphrase && (
            <button
              type="button"
              onClick={handleLock}
              className="cursor-pointer inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <Lock className="h-3.5 w-3.5" />
              Lock Vault
            </button>
          )}
        </div>
      </div>

      {/* Locked State */}
      {!unlockedPassphrase ? (
        <form
          onSubmit={handleUnlock}
          className="mx-auto max-w-lg rounded-3xl border border-[#EAE0D2] bg-white p-6 sm:p-8 text-center hoop-card-shadow"
        >
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF1F6] text-[#1F2E4D]">
            <KeyRound className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-serif text-2xl font-semibold text-[#1F2E4D]">
            Unlock Your Private Vault
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#655C52]">
            {rows.length > 0
              ? `You have ${rows.length} encrypted ${rows.length === 1 ? 'note' : 'notes'} stored safely. Enter your secret passphrase to decrypt them in memory.`
              : 'Create a secret passphrase only you know. It is never sent to or stored on any server.'}
          </p>

          <div className="relative mt-5">
            <input
              type={showPassphrase ? 'text' : 'password'}
              value={passphraseInput}
              onChange={(e) => setPassphraseInput(e.target.value)}
              placeholder="Enter vault passphrase…"
              autoComplete="current-password"
              className="w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] py-3 pl-4 pr-11 text-sm text-[#2B2620] focus:border-[#C69C3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C69C3A]/20"
            />
            <button
              type="button"
              onClick={() => setShowPassphrase((p) => !p)}
              className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#655C52] hover:bg-[#EAE0D2]"
              aria-label={showPassphrase ? 'Hide passphrase' : 'Show passphrase'}
            >
              {showPassphrase ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-3 rounded-xl bg-[#F7E8ED] px-3 py-2 text-xs font-medium text-[#9E3A58]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="cursor-pointer mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1F2E4D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2B3D63]"
          >
            <Unlock className="h-4 w-4" />
            Unlock &amp; Decrypt Notes
          </button>

          <p className="mt-4 text-[11px] text-[#8E8478]">
            Tip: Remember your passphrase — because this is true zero-knowledge E2EE, nobody
            can reset or read your notes without it.
          </p>
        </form>
      ) : (
        /* Unlocked State */
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#2F4838]">
              Vault unlocked in browser memory • {decryptedNotes.length} encrypted{' '}
              {decryptedNotes.length === 1 ? 'note' : 'notes'}
            </p>
            <button
              type="button"
              onClick={openNewNote}
              className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#2F4838] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3D5B47]"
            >
              <Plus className="h-4 w-4" />
              New Encrypted Note
            </button>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-2xl border border-[#C95A7A]/35 bg-[#F7E8ED] px-4 py-3 text-xs font-medium text-[#9E3A58]"
            >
              {error}
            </p>
          )}

          {composerOpen && (
            <form
              onSubmit={handleSaveNote}
              className="animate-fade-up rounded-3xl border border-[#C69C3A]/45 bg-white p-5 sm:p-6 hoop-card-shadow"
            >
              <h3 className="font-serif text-xl font-semibold text-[#1F2E4D]">
                {editingId ? 'Edit & Re-Encrypt Note' : 'New Private Encrypted Note'}
              </h3>
              <p className="mt-0.5 text-xs text-[#655C52]">
                Encrypted locally with a fresh random 16-byte salt &amp; 12-byte IV on save.
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                    Note Title
                  </label>
                  <input
                    type="text"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    placeholder="e.g. Meera's Anniversary Hoop"
                    className="mt-1 w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] px-4 py-2.5 text-sm focus:border-[#C69C3A] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                    Tag
                  </label>
                  <select
                    value={noteTag}
                    onChange={(e) => setNoteTag(e.target.value as NotePayload['tag'])}
                    className="mt-1 w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] px-4 py-2.5 text-sm focus:border-[#C69C3A] focus:bg-white focus:outline-none"
                  >
                    {NOTE_TAGS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                    Client Name (optional)
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Kept encrypted"
                    className="mt-1 w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] px-4 py-2.5 text-sm focus:border-[#C69C3A] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                    Phone / Delivery Info (optional)
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Kept encrypted"
                    className="mt-1 w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] px-4 py-2.5 text-sm focus:border-[#C69C3A] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                    Private Note / Gift Message
                  </label>
                  <textarea
                    rows={4}
                    value={noteBody}
                    onChange={(e) => setNoteBody(e.target.value)}
                    placeholder="Private gift card wording, delivery address, thread cost notes, client preferences..."
                    className="mt-1 w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] px-4 py-2.5 text-sm leading-relaxed focus:border-[#C69C3A] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setComposerOpen(false);
                    setEditingId(null);
                  }}
                  className="cursor-pointer rounded-full border border-[#EAE0D2] bg-white px-4 py-2 text-xs font-semibold text-[#655C52] hover:bg-[#F1E8DB]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#1F2E4D] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#2B3D63] disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                  {editingId ? 'Re-Encrypt & Save' : 'Encrypt & Save'}
                </button>
              </div>
            </form>
          )}

          {loading ? (
            <div className="flex items-center justify-center rounded-3xl border border-[#EAE0D2] bg-white py-12 text-sm text-[#655C52]">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#C69C3A]" />
              Decrypting notes in your browser…
            </div>
          ) : decryptedNotes.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#C69C3A]/45 bg-white/80 px-6 py-12 text-center">
              <p className="font-serif text-xl font-semibold text-[#1F2E4D]">
                Your encrypted vault is empty
              </p>
              <p className="mt-1.5 text-sm text-[#655C52]">
                Save private client phone numbers, addresses, or heartfelt gift messages
                here — unreadable to anyone without your passphrase.
              </p>
              <button
                type="button"
                onClick={openNewNote}
                className="cursor-pointer mt-4 inline-flex items-center gap-2 rounded-full bg-[#1F2E4D] px-5 py-2.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Write First Encrypted Note
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {decryptedNotes.map((item) => {
                const { row, payload } = item;
                const cipherOpen = expandedCipherId === row.id;

                return (
                  <div
                    key={row.id}
                    className="flex flex-col rounded-3xl border border-[#EAE0D2] bg-white p-5 hoop-card-shadow"
                  >
                    {payload ? (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="inline-block rounded-full bg-[#EEF1F6] px-2.5 py-0.5 text-[11px] font-medium text-[#1F2E4D]">
                              {payload.tag}
                            </span>
                            <h3 className="mt-2 font-serif text-lg font-semibold text-[#1F2E4D]">
                              {payload.title}
                            </h3>
                          </div>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => openEditNote(item)}
                              className="cursor-pointer rounded-full border border-[#EAE0D2] px-3 py-1 text-[11px] font-medium text-[#2F4838] hover:bg-[#E9F0EB]"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteNote(row.id)}
                              className="cursor-pointer inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#EAE0D2] text-[#C95A7A] hover:bg-[#F7E8ED]"
                              aria-label="Delete encrypted note"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {(payload.clientName || payload.phone) && (
                          <div className="mt-2.5 flex flex-wrap gap-2 text-xs text-[#655C52]">
                            {payload.clientName && (
                              <span className="rounded-lg bg-[#FAF6F0] px-2.5 py-1">
                                Client: <strong className="text-[#2B2620]">{payload.clientName}</strong>
                              </span>
                            )}
                            {payload.phone && (
                              <span className="rounded-lg bg-[#FAF6F0] px-2.5 py-1">
                                Contact: <strong className="text-[#2B2620]">{payload.phone}</strong>
                              </span>
                            )}
                          </div>
                        )}

                        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#4F473E]">
                          {payload.body}
                        </p>
                      </>
                    ) : (
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F7E8ED] px-2.5 py-0.5 text-[11px] font-medium text-[#9E3A58]">
                            <Lock className="h-3 w-3" />
                            Locked with another passphrase
                          </span>
                          <p className="mt-2 text-xs text-[#655C52]">
                            This note could not be decrypted with the current passphrase.
                            Lock and re-enter its original passphrase to read it.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteNote(row.id)}
                          className="cursor-pointer inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#EAE0D2] text-[#C95A7A] hover:bg-[#F7E8ED]"
                          aria-label="Delete note"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    {/* Raw stored ciphertext proof inspector */}
                    <div className="mt-auto pt-4">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCipherId(cipherOpen ? null : row.id)
                        }
                        className="cursor-pointer inline-flex items-center gap-1 text-[11px] font-medium text-[#8E6B1E] hover:text-[#1F2E4D]"
                      >
                        {cipherOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                        Inspect stored database payload (ciphertext / iv / salt)
                      </button>

                      {cipherOpen && (
                        <div className="mt-2 space-y-1.5 rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] p-3 font-mono text-[10px] leading-relaxed text-[#4F473E] break-all">
                          <p>
                            <strong className="text-[#1F2E4D]">ciphertext:</strong>{' '}
                            {row.ciphertext}
                          </p>
                          <p>
                            <strong className="text-[#2F4838]">iv:</strong> {row.iv}
                          </p>
                          <p>
                            <strong className="text-[#C95A7A]">salt:</strong> {row.salt}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

