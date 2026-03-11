import React from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors } from "../../theme/colors";
import { Screen } from "../../components/layout/Screen";
import { useGetMeQuery, useLogoutMutation } from "../../features/auth/authApi";
import { removeAccessToken } from "../../features/auth/authStorage";
import { clearCredentials } from "../../features/auth/authSlice";
import { useAppDispatch } from "../../store/hooks";
import { baseApi } from "../../api/baseApi";

function getInitials(firstName: string, lastName: string) {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
}

function formatDate(dateString?: string | null) {
  if (!dateString) return "Nespecificat";

  const date = new Date(dateString);
  const d = date.getDate().toString().padStart(2, "0");
  const m = (date.getMonth() + 1).toString().padStart(2, "0");
  const y = date.getFullYear();
  return `${d}.${m}.${y}`;
}

const ROLE_LABEL: Record<string, string> = {
  OWNER: "Proprietar",
  EMPLOYEE: "Angajat",
  ADMIN: "Administrator",
};

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function ActionRow({
  icon,
  label,
  onPress,
  danger,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.actionRow,
        pressed && styles.actionRowPressed,
      ]}
      onPress={onPress}
    >
      <View style={[styles.actionIcon, danger && styles.actionIconDanger]}>
        <MaterialCommunityIcons
          name={icon as any}
          size={18}
          color={danger ? colors.danger : colors.sage}
        />
      </View>

      <Text style={[styles.actionLabel, danger && styles.actionLabelDanger]}>
        {label}
      </Text>

      {!danger && (
        <MaterialCommunityIcons
          name="chevron-right"
          size={18}
          color={colors.inkPale}
        />
      )}
    </Pressable>
  );
}

export function ProfileScreen({ navigation }: any) {
  const dispatch = useAppDispatch();
  const { data: me, isLoading } = useGetMeQuery();
  const [logout, { isLoading: isLogoutLoading }] = useLogoutMutation();

  if (isLoading || !me) {
    return (
      <Screen>
        <View style={styles.loadingWrap}>
          <Text style={styles.loadingText}>Se încarcă profilul...</Text>
        </View>
      </Screen>
    );
  }

  const user = {
    firstName: me.firstName,
    lastName: me.lastName,
    email: me.email,
    phoneNumber: me.phoneNumber,
    role: me.role,
    birthDate: me.birthDate,
    farmOwned: me.farmOwned,
    subdivision: me.subdivision,
  };

  const secondaryLabel =
    user.role === "OWNER" ? user.farmOwned?.name : user.subdivision?.name;

  const secondaryLabelTitle = user.role === "OWNER" ? "Fermă" : "Subdiviziune";

  const handleLogout = () => {
    if (isLogoutLoading) return;

    Alert.alert("Deconectare", "Sigur vrei să te deconectezi?", [
      {
        text: "Anulează",
        style: "cancel",
      },
      {
        text: "Deconectează",
        style: "destructive",
        onPress: async () => {
          try {
            await logout().unwrap();
          } catch (error) {
            console.log("Logout error:", error);
          } finally {
            await removeAccessToken();
            dispatch(clearCredentials());
            dispatch(baseApi.util.resetApiState());
          }
        },
      },
    ]);
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.greenHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {getInitials(user.firstName, user.lastName)}
            </Text>
          </View>

          <Text style={styles.name}>
            {user.firstName} {user.lastName}
          </Text>

          <View style={styles.roleBadge}>
            <MaterialCommunityIcons
              name="leaf"
              size={11}
              color={colors.warmWhite}
            />
            <Text style={styles.roleBadgeText}>{ROLE_LABEL[user.role]}</Text>
          </View>

          {secondaryLabel && (
            <Text style={styles.farmLabel}>{secondaryLabel}</Text>
          )}
        </View>

        <View style={styles.card}>
          <InfoRow label="Email" value={user.email} />
          <View style={styles.divider} />

          <InfoRow label="Telefon" value={user.phoneNumber} />
          <View style={styles.divider} />

          <InfoRow
            label="Data nașterii"
            value={formatDate(user.birthDate)}
          />

          {secondaryLabel && (
            <>
              <View style={styles.divider} />
              <InfoRow label={secondaryLabelTitle} value={secondaryLabel} />
            </>
          )}
        </View>

        <View style={styles.card}>
          <ActionRow
            icon="account-outline"
            label="Editează profilul"
            onPress={() => navigation.navigate("EditProfile")}
          />
          <View style={styles.divider} />

          <ActionRow
            icon="lock-reset"
            label="Schimbă parola"
            onPress={() => navigation.navigate("ChangePassword")}
          />
          <View style={styles.divider} />

          <ActionRow
            icon="bell-outline"
            label="Notificări"
            onPress={() => {}}
          />
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.logoutBtn,
            pressed && styles.logoutBtnPressed,
            isLogoutLoading && styles.logoutBtnDisabled,
          ]}
          onPress={handleLogout}
          disabled={isLogoutLoading}
        >
          <MaterialCommunityIcons
            name="logout"
            size={16}
            color={colors.danger}
          />
          <Text style={styles.logoutText}>
            {isLogoutLoading ? "Se deconectează..." : "Deconectare"}
          </Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: 40,
    gap: 16,
  },

  loadingWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.inkSoft,
  },

  greenHeader: {
    backgroundColor: colors.border,
    paddingTop: 32,
    paddingBottom: 24,
    paddingHorizontal: 20,
    alignItems: "center",
    gap: 6,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.warmWhite,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  avatarText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 26,
    color: colors.sageDark,
  },
  name: {
    fontFamily: "Fraunces_300Light",
    fontSize: 26,
    color: colors.ink,
    lineHeight: 30,
    textAlign: "center",
  },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.sage,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  roleBadgeText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: colors.warmWhite,
  },
  farmLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.inkSoft,
    marginTop: 2,
  },

  card: {
    marginHorizontal: 20,
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 16,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  infoLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
  },
  infoValue: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.ink,
    textAlign: "right",
    flex: 1,
    marginLeft: 12,
  },

  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  actionRowPressed: {
    backgroundColor: colors.border,
  },
  actionIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  actionIconDanger: {
    backgroundColor: "#FDECEA",
  },
  actionLabel: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: colors.ink,
  },
  actionLabelDanger: {
    color: colors.danger,
  },

  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 20,
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#F5C6C5",
    paddingVertical: 16,
  },
  logoutBtnPressed: {
    backgroundColor: "#FDECEA",
  },
  logoutBtnDisabled: {
    opacity: 0.7,
  },
  logoutText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 15,
    color: colors.danger,
  },
});
