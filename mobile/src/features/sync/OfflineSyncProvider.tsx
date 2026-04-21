import NetInfo from "@react-native-community/netinfo";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Alert } from "react-native";
import {
  type OfflineOperationType,
  getPendingOperationCount,
  initializeOfflineSync,
  syncQueuedOperations,
} from "./offlineSync";
import { initializeEntityCache } from "./entityCache";
import { store } from "../../store/store";
import { baseApi } from "../../api/baseApi";

type OfflineSyncContextValue = {
  isOnline: boolean;
  isSyncing: boolean;
  pendingCount: number;
  refreshPendingCount: () => Promise<void>;
  triggerSyncNow: () => Promise<void>;
};

const OfflineSyncContext = createContext<OfflineSyncContextValue | null>(null);

function invalidateTagsForOperations(operationTypes: OfflineOperationType[]): void {
  if (operationTypes.length === 0) {
    return;
  }

  const tags = new Set<string>();
  for (const type of operationTypes) {
    if (type === "resource_movement_create") {
      tags.add("Resource");
      tags.add("Notification");
    }

    if (type === "animal_log_create") {
      tags.add("Animal");
    }

    if (type === "animal_production_create") {
      tags.add("Animal");
      tags.add("AnimalProduction");
    }

    if (type === "crop_log_create") {
      tags.add("CropLogs");
      tags.add("Crops");
    }

    if (type === "harvest_entry_create") {
      tags.add("HarvestEntries");
      tags.add("Crops");
    }
  }

  if (tags.size > 0) {
    store.dispatch(baseApi.util.invalidateTags(Array.from(tags) as any));
  }
}

type Props = {
  children: React.ReactNode;
};

export function OfflineSyncProvider({ children }: Props) {
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const wasOnlineRef = useRef<boolean>(true);
  const isSyncingRef = useRef<boolean>(false);

  const refreshPendingCount = useCallback(async () => {
    const count = await getPendingOperationCount();
    setPendingCount(count);
  }, []);

  const triggerSyncNow = useCallback(async () => {
    if (isSyncingRef.current) {
      return;
    }

    isSyncingRef.current = true;
    setIsSyncing(true);
    try {
      const result = await syncQueuedOperations();
      setPendingCount(result.pendingCount);
      invalidateTagsForOperations(result.syncedOperationTypes);
    } finally {
      isSyncingRef.current = false;
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      await initializeOfflineSync();
      await initializeEntityCache();

      const current = await NetInfo.fetch();
      const onlineNow = Boolean(
        current.isConnected && current.isInternetReachable !== false,
      );

      if (!mounted) {
        return;
      }

      setIsOnline(onlineNow);
      wasOnlineRef.current = onlineNow;
      await refreshPendingCount();

      if (onlineNow) {
        await triggerSyncNow();
      }
    };

    bootstrap();

    const unsubscribe = NetInfo.addEventListener((state) => {
      const onlineNow = Boolean(
        state.isConnected && state.isInternetReachable !== false,
      );

      setIsOnline(onlineNow);

      const wasOnline = wasOnlineRef.current;
      if (wasOnline !== onlineNow) {
        if (!onlineNow) {
          Alert.alert(
            "Mod offline",
            "Aplicația este offline. Operațiunile noi vor fi sălvate local și sincronizate la reconectare.",
          );
        } else {
          Alert.alert(
            "Conexiune restabilită",
            "Sincronizăm operatiunile sălvate local.",
          );
          void triggerSyncNow();
        }
      }

      wasOnlineRef.current = onlineNow;
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [refreshPendingCount, triggerSyncNow]);

  const value = useMemo<OfflineSyncContextValue>(
    () => ({
      isOnline,
      isSyncing,
      pendingCount,
      refreshPendingCount,
      triggerSyncNow,
    }),
    [isOnline, isSyncing, pendingCount, refreshPendingCount, triggerSyncNow],
  );

  return (
    <OfflineSyncContext.Provider value={value}>
      {children}
    </OfflineSyncContext.Provider>
  );
}

export function useOfflineSync(): OfflineSyncContextValue {
  const context = useContext(OfflineSyncContext);
  if (!context) {
    throw new Error("useOfflineSync must be used within OfflineSyncProvider");
  }

  return context;
}