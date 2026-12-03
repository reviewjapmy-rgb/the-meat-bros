import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  Lock,
  LogOut,
  Minus,
  Plus,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { BRAND_CONFIG, type CutId } from '../config/links';
import {
  getStockBadgeInfo,
  INVENTORY_LIMITS,
  sanitizeStockCount,
  verifyAdminPin,
  type WeeklyBatchState,
} from '../utils/inventory';
import type { PublishResult } from '../hooks/useLiveInventory';

interface AdminStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  inventory: WeeklyBatchState;
  authUser: User | null;
  isCloudAdmin: boolean;
  isAuthBusy: boolean;
  isPublishing: boolean;
  onSignInGoogle: () => Promise<{ ok: boolean; message: string }>;
  onSignOutGoogle: () => Promise<void>;
  onPublish: (
    draft: Omit<WeeklyBatchState, 'updatedAtIso' | 'source'>,
  ) => Promise<PublishResult>;
  onNotify: (message: string) => void;
}

const DROP_DATE_PRESETS = [
  'Fresh Drop: Friday, 4 Dec',
  'Fresh Drop: Saturday, 5 Dec',
  'Next Drop: Friday, 11 Dec',
] as const;

export function AdminStockModal({
  isOpen,
  onClose,
  inventory,
  authUser,
  isCloudAdmin,
  isAuthBusy,
  isPublishing,
  onSignInGoogle,
  onSignOutGoogle,
  onPublish,
  onNotify,
}: AdminStockModalProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [breed, setBreed] = useState(inventory.breed);
  const [dryAgedDays, setDryAgedDays] = useState(inventory.dryAgedDays);
  const [pricePerKg, setPricePerKg] = useState(inventory.pricePerKg);
  const [approxWeight, setApproxWeight] = useState(inventory.approxWeight);
  const [weeklyDropDate, setWeeklyDropDate] = useState(inventory.weeklyDropDate);
  const [stocks, setStocks] = useState<Record<CutId, number>>(inventory.stocks);

  const pinFieldRef = useRef<HTMLInputElement>(null);

  // Sync draft form with latest live inventory whenever the modal opens
  useEffect(() => {
    if (!isOpen) {
      setPinInput('');
      setPinError(null);
      setAuthNotice(null);
      return;
    }

    setBreed(inventory.breed);
    setDryAgedDays(inventory.dryAgedDays);
    setPricePerKg(inventory.pricePerKg);
    setApproxWeight(inventory.approxWeight);
    setWeeklyDropDate(inventory.weeklyDropDate);
    setStocks(inventory.stocks);

    if (!unlocked) {
      window.setTimeout(() => pinFieldRef.current?.focus(), 60);
    }
  }, [isOpen, inventory, unlocked]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handlePinSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (verifyAdminPin(pinInput)) {
      setUnlocked(true);
      setPinError(null);
      setPinInput('');
    } else {
      setPinError('Incorrect 4-digit PIN. Try again.');
      setPinInput('');
      pinFieldRef.current?.focus();
    }
  };

  const handlePinChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '').slice(0, 4);
    setPinInput(digitsOnly);
    setPinError(null);
    if (digitsOnly.length === 4 && verifyAdminPin(digitsOnly)) {
      setUnlocked(true);
      setPinInput('');
    }
  };

  const adjustStock = (cutId: CutId, delta: number) => {
    setStocks((prev) => ({
      ...prev,
      [cutId]: sanitizeStockCount((prev[cutId] ?? 0) + delta),
    }));
  };

  const setExactStock = (cutId: CutId, rawValue: string) => {
    if (rawValue.trim() === '') {
      setStocks((prev) => ({ ...prev, [cutId]: 0 }));
      return;
    }
    setStocks((prev) => ({
      ...prev,
      [cutId]: sanitizeStockCount(rawValue),
    }));
  };

  const handleGoogleSignIn = async () => {
    setAuthNotice(null);
    const result = await onSignInGoogle();
    if (result.ok) {
      onNotify(result.message);
    } else {
      setAuthNotice(result.message);
    }
  };

  const handlePublish = async () => {
    const result = await onPublish({
      breed,
      dryAgedDays,
      pricePerKg,
      approxWeight,
      weeklyDropDate,
      stocks,
    });
    if (result.ok) {
      onNotify(result.message);
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-[3px] sm:items-center sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="animate-hub-sheet flex max-h-[92svh] w-full max-w-[440px] flex-col overflow-hidden rounded-t-[28px] bg-[#F7F7F8] text-[#141416] shadow-[0_24px_60px_rgba(0,0,0,0.42)] ring-1 ring-black/10 sm:rounded-[28px]">
        {/* Mobile grab bar */}
        <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-black/15" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-3 sm:pt-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#9B1414]">
              {unlocked ? 'ADMIN CONTROL PANEL' : 'RESTRICTED ACCESS'}
            </p>
            <h2
              id="admin-modal-title"
              className="truncate text-[18px] font-extrabold tracking-[-0.025em] text-[#141416]"
            >
              {unlocked ? 'Live Stock Manager' : 'Enter Admin PIN'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin panel"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-[#141416] shadow-sm ring-1 ring-black/[0.08] transition-transform duration-150 hover:bg-[#EFEFF2] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1414]"
          >
            <X className="h-5 w-5" strokeWidth={2.25} />
          </button>
        </div>

        {!unlocked ? (
          /* STEP 1: 4-Digit Admin PIN Gate */
          <form
            onSubmit={handlePinSubmit}
            className="px-5 pb-[max(24px,env(safe-area-inset-bottom))] pt-2"
          >
            <div className="rounded-3xl bg-white p-5 text-center ring-1 ring-black/[0.06]">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#141416] text-white">
                <Lock className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
              </div>

              <p className="mt-3 text-[13px] font-semibold text-[#52525B]">
                Enter the 4-digit Admin PIN to update weekly batch stock from your phone.
              </p>

              <label htmlFor="admin-pin-input" className="sr-only">
                4-digit Admin PIN
              </label>
              <input
                ref={pinFieldRef}
                id="admin-pin-input"
                type="password"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={4}
                value={pinInput}
                onChange={(e) => handlePinChange(e.target.value)}
                placeholder="• • • •"
                aria-invalid={pinError ? 'true' : 'false'}
                className="mt-4 h-14 w-full rounded-2xl bg-[#F4F4F7] px-4 text-center text-[26px] font-extrabold tracking-[0.45em] text-[#141416] ring-1 ring-inset ring-black/10 focus:bg-white focus:outline-2 focus:outline-[#9B1414]"
              />

              {pinError && (
                <p
                  role="alert"
                  className="mt-2.5 text-[12px] font-bold text-[#B91C1C]"
                >
                  {pinError}
                </p>
              )}

              <button
                type="submit"
                className="hub-obsidian-gradient mt-4 flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-2xl px-4 text-[14px] font-extrabold text-white transition-transform duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141416]"
              >
                Unlock Stock Manager
              </button>
            </div>
          </form>
        ) : (
          /* STEP 2: Unlocked Mobile-Friendly Live Stock Manager */
          <>
            <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-5 pb-4">
              {/* Cloud Real-Time Sync Account Bar */}
              <div className="rounded-2xl bg-white p-3.5 ring-1 ring-black/[0.06]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isCloudAdmin
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {isCloudAdmin ? (
                        <Cloud className="h-4.5 w-4.5" strokeWidth={2.2} />
                      ) : (
                        <CloudOff className="h-4.5 w-4.5" strokeWidth={2.2} />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-extrabold text-[#141416]">
                        {isCloudAdmin
                          ? 'Cloud Live Sync Active'
                          : 'Device Preview Mode'}
                      </p>
                      <p className="truncate text-[11px] font-medium text-[#64646E]">
                        {isCloudAdmin && authUser?.email
                          ? authUser.email
                          : 'Sync live to all phones'}
                      </p>
                    </div>
                  </div>

                  {isCloudAdmin ? (
                    <button
                      type="button"
                      disabled={isAuthBusy}
                      onClick={() => void onSignOutGoogle()}
                      aria-label="Sign out of Admin Google account"
                      className="flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-[#F3F3F6] px-2.5 text-[11.5px] font-bold text-[#52525B] hover:bg-[#E7E7EC]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign Out</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isAuthBusy}
                      onClick={() => void handleGoogleSignIn()}
                      className="flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#141416] px-3 text-[11.5px] font-bold text-white whitespace-nowrap hover:bg-[#27272A] disabled:opacity-60"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>{isAuthBusy ? 'Signing in…' : 'Google Sync'}</span>
                    </button>
                  )}
                </div>

                {authNotice && (
                  <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-[11.5px] font-semibold text-amber-900">
                    {authNotice}
                  </p>
                )}
              </div>

              {/* Weekly Drop Date Editor */}
              <div className="rounded-2xl bg-white p-3.5 ring-1 ring-black/[0.06]">
                <label
                  htmlFor="weekly-drop-date-input"
                  className="block text-[10.5px] font-bold uppercase tracking-[0.11em] text-[#767681]"
                >
                  Weekly Drop Date
                </label>
                <input
                  id="weekly-drop-date-input"
                  type="text"
                  maxLength={INVENTORY_LIMITS.weeklyDropDateMax}
                  value={weeklyDropDate}
                  onChange={(e) => setWeeklyDropDate(e.target.value)}
                  placeholder="Fresh Drop: Friday, 4 Dec"
                  className="mt-1.5 h-11 w-full rounded-xl bg-[#F5F5F8] px-3 text-[13.5px] font-bold text-[#141416] ring-1 ring-inset ring-black/[0.08] focus:bg-white focus:outline-2 focus:outline-[#9B1414]"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {DROP_DATE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setWeeklyDropDate(preset)}
                      className={`min-h-[32px] cursor-pointer rounded-lg px-2.5 text-[11px] font-bold transition-colors ${
                        weeklyDropDate === preset
                          ? 'bg-[#141416] text-white'
                          : 'bg-[#F3F3F6] text-[#52525B] hover:bg-[#E7E7EC]'
                      }`}
                    >
                      {preset.replace('Fresh Drop: ', '').replace('Next Drop: ', '')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Batch Breed & Price Quick Editor */}
              <div className="grid grid-cols-2 gap-2.5 rounded-2xl bg-white p-3.5 ring-1 ring-black/[0.06]">
                <div>
                  <label
                    htmlFor="batch-breed-input"
                    className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#767681]"
                  >
                    Current Breed
                  </label>
                  <input
                    id="batch-breed-input"
                    type="text"
                    maxLength={INVENTORY_LIMITS.breedMax}
                    value={breed}
                    onChange={(e) => setBreed(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl bg-[#F5F5F8] px-3 text-[13px] font-bold text-[#141416] ring-1 ring-inset ring-black/[0.08] focus:bg-white focus:outline-2 focus:outline-[#9B1414]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="batch-price-input"
                    className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#767681]"
                  >
                    Price / kg
                  </label>
                  <input
                    id="batch-price-input"
                    type="text"
                    maxLength={INVENTORY_LIMITS.pricePerKgMax}
                    value={pricePerKg}
                    onChange={(e) => setPricePerKg(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl bg-[#F5F5F8] px-3 text-[13px] font-bold text-[#141416] ring-1 ring-inset ring-black/[0.08] focus:bg-white focus:outline-2 focus:outline-[#9B1414]"
                  />
                </div>
              </div>

              {/* Per-Cut Stock Controls (-1 / Exact Input / +1) */}
              <div className="rounded-2xl bg-white p-3.5 ring-1 ring-black/[0.06]">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.11em] text-[#767681]">
                  Slabs Remaining Per Cut
                </p>

                <div className="mt-2 divide-y divide-[#EFEFF2]">
                  {BRAND_CONFIG.cutsSection.items.map((cut) => {
                    const count = stocks[cut.id] ?? 0;
                    const badge = getStockBadgeInfo(count, weeklyDropDate);

                    return (
                      <div
                        key={cut.id}
                        className="flex items-center justify-between gap-2.5 py-3 first:pt-2 last:pb-1"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13.5px] font-extrabold text-[#141416]">
                            {cut.name}
                          </p>
                          <p
                            className={`mt-0.5 text-[11px] font-bold ${
                              badge.tier === 'sold_out'
                                ? 'text-[#B91C1C]'
                                : badge.tier === 'low'
                                  ? 'text-[#B45309]'
                                  : 'text-[#15803D]'
                            }`}
                          >
                            {badge.tier === 'sold_out'
                              ? 'Sold Out (Pre-Order)'
                              : badge.tier === 'low'
                                ? 'Low Stock Urgency'
                                : 'In Stock'}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => adjustStock(cut.id, -1)}
                            aria-label={`Decrease ${cut.name} stock by 1`}
                            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-[#F3F3F6] text-[#141416] ring-1 ring-inset ring-black/[0.07] transition-colors hover:bg-[#E7E7EC] active:scale-95"
                          >
                            <Minus className="h-4 w-4" strokeWidth={2.5} />
                          </button>

                          <label htmlFor={`stock-${cut.id}`} className="sr-only">
                            {cut.name} stock count
                          </label>
                          <input
                            id={`stock-${cut.id}`}
                            type="number"
                            inputMode="numeric"
                            min={0}
                            max={999}
                            value={count}
                            onChange={(e) => setExactStock(cut.id, e.target.value)}
                            className="h-11 w-14 rounded-xl bg-[#F7F7F9] text-center text-[15px] font-extrabold text-[#141416] tabular-nums ring-1 ring-inset ring-black/[0.09] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none focus:bg-white focus:outline-2 focus:outline-[#9B1414]"
                          />

                          <button
                            type="button"
                            onClick={() => adjustStock(cut.id, 1)}
                            aria-label={`Increase ${cut.name} stock by 1`}
                            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-[#141416] text-white transition-colors hover:bg-[#27272A] active:scale-95"
                          >
                            <Plus className="h-4 w-4" strokeWidth={2.5} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sticky Bottom Publish Live Update Button */}
            <div className="border-t border-black/[0.06] bg-white px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
              <button
                type="button"
                disabled={isPublishing}
                onClick={() => void handlePublish()}
                className="hub-brand-gradient flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 text-[14.5px] font-extrabold tracking-[-0.01em] text-white shadow-[0_10px_22px_rgba(155,20,20,0.28)] transition-transform duration-150 active:scale-[0.985] disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1414]"
              >
                {isPublishing ? (
                  <>
                    <CheckCircle2 className="h-4.5 w-4.5" />
                    <span>Publishing…</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4.5 w-4.5" strokeWidth={2.3} />
                    <span>Publish Live Update</span>
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
