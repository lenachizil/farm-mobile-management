import React from "react";
import { StyleSheet, Text, View, StyleProp, ViewStyle } from "react-native";
import { SafeAreaView, Edge } from "react-native-safe-area-context";
import { colors } from "../../theme/colors";
import { useOfflineSync } from "../../features/sync/OfflineSyncProvider";

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  edges?: Edge[];
};

export function Screen({ children, style, edges = ["top", "left", "right"] }: Props) {
  const { isOnline, isSyncing, pendingCount } = useOfflineSync();

  const showOfflineBanner = !isOnline;
  const showPendingBanner = pendingCount > 0;

  return (
    <SafeAreaView style={styles.safe} edges={edges}>
      {showOfflineBanner ? (
        <View style={styles.offlineBanner}>
          <Text style={styles.bannerText}>
            Offline: operațiunile sunt sălvate local și se sincronizează la reconectare.
          </Text>
        </View>
      ) : null}

      {showPendingBanner ? (
        <View style={styles.syncBanner}>
          <Text style={styles.bannerText}>
            {!isOnline
              ? `${pendingCount} operațiuni sunt în coadă și se trimit la reconectare.`
              : isSyncing
                ? `Sincronizare în curs: ${pendingCount} operațiuni în coadă.`
                : `${pendingCount} operațiuni așteaptă sincronizarea.`}
          </Text>
        </View>
      ) : null}

      <View style={[styles.container, style]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  container: { flex: 1, backgroundColor: colors.cream },
  offlineBanner: {
    backgroundColor: "#7a4c00",
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  syncBanner: {
    backgroundColor: colors.sageDark,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  bannerText: {
    color: colors.warmWhite,
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    textAlign: "center",
  },
});
