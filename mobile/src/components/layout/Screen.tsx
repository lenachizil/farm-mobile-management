import React from "react";
import { StyleSheet, Text, View, StyleProp, ViewStyle, Platform } from "react-native";
import { SafeAreaView, Edge, useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../theme/colors";
import { useOfflineSync } from "../../features/sync/OfflineSyncProvider";

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  edges?: Edge[];
};

export function Screen({ children, style, edges = ["top", "left", "right"] }: Props) {
  const { isOnline, isSyncing, pendingCount } = useOfflineSync();
  const insets = useSafeAreaInsets();

  const showOfflineBanner = !isOnline;
  const showPendingBanner = pendingCount > 0;
  const hasTopStatusBanner = showOfflineBanner || showPendingBanner;
  const shouldCompensateTopInset = Platform.OS === "ios" && !edges.includes("top");
  const bannerTopPadding = shouldCompensateTopInset ? insets.top + 8 : 8;

  return (
    <SafeAreaView
      style={[
        styles.safe,
        hasTopStatusBanner && styles.safeWithStatusBanner,
      ]}
      edges={edges}
    >
      {showOfflineBanner ? (
        <View style={[styles.offlineBanner, { paddingTop: bannerTopPadding }]}>
          <Text style={styles.bannerText}>
            Offline: operațiunile sunt salvate local și se sincronizează la reconectare.
          </Text>
        </View>
      ) : null}

      {showPendingBanner ? (
        <View style={[styles.syncBanner, { paddingTop: bannerTopPadding }]}>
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
  safeWithStatusBanner: { backgroundColor: "#7a4c00" },
  container: { flex: 1, backgroundColor: colors.cream },
  offlineBanner: {
    backgroundColor: "#7a4c00",
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  syncBanner: {
    backgroundColor: "#7a4c00",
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
