import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { BRAND_CONFIG } from '../config/links';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  fromFirestoreInventoryDoc,
  getDefaultWeeklyBatchState,
  LOCAL_STORAGE_INVENTORY_KEY,
  sanitizeWeeklyBatchDraft,
  toFirestoreInventoryPayload,
  type WeeklyBatchState,
} from '../utils/inventory';

const INVENTORY_DOC_PATH = `${BRAND_CONFIG.admin.inventoryCollection}/${BRAND_CONFIG.admin.inventoryDocId}`;

export interface PublishResult {
  readonly ok: boolean;
  readonly mode: 'cloud' | 'local';
  readonly message: string;
}

function readLocalFallback(): WeeklyBatchState {
  if (typeof window === 'undefined') {
    return getDefaultWeeklyBatchState();
  }
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_INVENTORY_KEY);
    if (!raw) {
      return getDefaultWeeklyBatchState();
    }
    const parsed = JSON.parse(raw) as Partial<WeeklyBatchState>;
    if (!parsed || !parsed.stocks) {
      return getDefaultWeeklyBatchState();
    }
    return sanitizeWeeklyBatchDraft(
      {
        breed: parsed.breed ?? BRAND_CONFIG.currentBatch.breed,
        dryAgedDays: parsed.dryAgedDays ?? BRAND_CONFIG.currentBatch.dryAgedDays,
        pricePerKg: parsed.pricePerKg ?? BRAND_CONFIG.currentBatch.pricePerKg,
        approxWeight: parsed.approxWeight ?? BRAND_CONFIG.currentBatch.approxWeight,
        weeklyDropDate:
          parsed.weeklyDropDate ?? BRAND_CONFIG.currentBatch.weeklyDropDate,
        stocks: parsed.stocks,
      },
      'local',
      parsed.updatedAtIso ?? new Date().toISOString(),
    );
  } catch {
    return getDefaultWeeklyBatchState();
  }
}

function writeLocalFallback(state: WeeklyBatchState): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(LOCAL_STORAGE_INVENTORY_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export function useLiveInventory() {
  const [inventory, setInventory] = useState<WeeklyBatchState>(() =>
    readLocalFallback(),
  );
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isCloudAdmin, setIsCloudAdmin] = useState(false);
  const [isAuthBusy, setIsAuthBusy] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // 1. Real-time Firestore listener on public storefront doc /inventory/weekly-batch
  useEffect(() => {
    const ref = doc(
      db,
      BRAND_CONFIG.admin.inventoryCollection,
      BRAND_CONFIG.admin.inventoryDocId,
    );

    const unsubscribe = onSnapshot(
      ref,
      (snapshot) => {
        if (snapshot.exists()) {
          const liveState = fromFirestoreInventoryDoc(
            snapshot.data() as Record<string, unknown>,
          );
          setInventory(liveState);
          writeLocalFallback(liveState);
          setSyncError(null);
        }
      },
      (error) => {
        // Keep storefront resilient with local/default fallback while logging structured FirestoreErrorInfo
        setSyncError('Offline mode — showing saved batch stock');
        try {
          handleFirestoreError(error, OperationType.GET, INVENTORY_DOC_PATH);
        } catch {
          // Structured error already logged for diagnostics; fallback state remains active
        }
      },
    );

    return () => unsubscribe();
  }, []);

  // 2. Track Firebase Auth user & admin authorization status
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user || !user.emailVerified) {
        setIsCloudAdmin(false);
        return;
      }

      if (
        user.email?.toLowerCase() ===
        BRAND_CONFIG.admin.bootstrapAdminEmail.toLowerCase()
      ) {
        setIsCloudAdmin(true);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', user.uid));
        setIsCloudAdmin(adminSnap.exists());
      } catch (error) {
        setIsCloudAdmin(false);
        try {
          handleFirestoreError(error, OperationType.GET, `admins/${user.uid}`);
        } catch {
          // Structured error logged
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const signInAdminWithGoogle = useCallback(async (): Promise<{
    ok: boolean;
    message: string;
  }> => {
    setIsAuthBusy(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      if (
        user.emailVerified &&
        user.email?.toLowerCase() ===
          BRAND_CONFIG.admin.bootstrapAdminEmail.toLowerCase()
      ) {
        setIsCloudAdmin(true);
        return { ok: true, message: 'Signed in as Live Cloud Admin' };
      }

      const adminSnap = await getDoc(doc(db, 'admins', user.uid));
      if (adminSnap.exists()) {
        setIsCloudAdmin(true);
        return { ok: true, message: 'Signed in as Live Cloud Admin' };
      }

      setIsCloudAdmin(false);
      return {
        ok: false,
        message: `Signed in as ${user.email ?? 'user'}, but only the authorized admin account can publish cloud updates.`,
      };
    } catch (error) {
      const msg =
        error instanceof Error && error.message.includes('popup-closed')
          ? 'Google sign-in popup closed'
          : 'Could not complete Google sign-in';
      return { ok: false, message: msg };
    } finally {
      setIsAuthBusy(false);
    }
  }, []);

  const signOutAdmin = useCallback(async () => {
    setIsAuthBusy(true);
    try {
      await signOut(auth);
      setIsCloudAdmin(false);
    } finally {
      setIsAuthBusy(false);
    }
  }, []);

  const publishInventoryUpdate = useCallback(
    async (
      draft: Omit<WeeklyBatchState, 'updatedAtIso' | 'source'>,
    ): Promise<PublishResult> => {
      setIsPublishing(true);
      const nowIso = new Date().toISOString();
      const localSanitized = sanitizeWeeklyBatchDraft(draft, 'local', nowIso);

      // Update immediately on this device + persist fallback
      setInventory(localSanitized);
      writeLocalFallback(localSanitized);

      const user = auth.currentUser;
      const online =
        typeof navigator === 'undefined' ? true : navigator.onLine !== false;

      if (!online || !user || !isCloudAdmin) {
        setIsPublishing(false);
        return {
          ok: true,
          mode: 'local',
          message: !online
            ? 'Saved offline • Reconnect to sync live'
            : 'Saved on device • Use Google Sync for all phones',
        };
      }

      try {
        const ref = doc(
          db,
          BRAND_CONFIG.admin.inventoryCollection,
          BRAND_CONFIG.admin.inventoryDocId,
        );
        const payload = toFirestoreInventoryPayload(localSanitized, user.uid);
        await setDoc(ref, {
          ...payload,
          updatedAt: serverTimestamp(),
        });

        const cloudState: WeeklyBatchState = {
          ...localSanitized,
          source: 'live',
        };
        setInventory(cloudState);
        writeLocalFallback(cloudState);
        setSyncError(null);
        setIsPublishing(false);
        return {
          ok: true,
          mode: 'cloud',
          message: 'Live stock published to all customer phones!',
        };
      } catch (error) {
        setIsPublishing(false);
        try {
          handleFirestoreError(error, OperationType.WRITE, INVENTORY_DOC_PATH);
        } catch {
          // Structured error logged for diagnostics
        }
        return {
          ok: true,
          mode: 'local',
          message:
            'Saved locally, but cloud sync was denied. Check Admin Google account.',
        };
      }
    },
    [isCloudAdmin],
  );

  return {
    inventory,
    authUser,
    isCloudAdmin,
    isAuthBusy,
    isPublishing,
    syncError,
    signInAdminWithGoogle,
    signOutAdmin,
    publishInventoryUpdate,
  };
}
