import React, { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { colors } from "../../theme/colors";
import {
  getPasswordHints,
  getPasswordStrength,
  STRENGTH_BAR_COLORS,
  STRENGTH_COLOR,
  Strength,
} from "../../utils/passwordStrength";

import {
  useChangePasswordMutation,
  useGetMeQuery,
} from "../../features/auth/authApi";
import { setUser } from "../../features/auth/authSlice";
import { mapMeToAuthUser } from "../../features/auth/authMappers";
import { useAppDispatch } from "../../store/hooks";

function RequirementRow({ ok, text }: { ok: boolean; text: string }) {
  return (
    <View style={styles.reqRow}>
      <View style={[styles.reqIcon, ok ? styles.reqIconOk : styles.reqIconOff]}>
        <Text
          style={[
            styles.reqIconText,
            ok ? styles.reqIconTextOk : styles.reqIconTextOff,
          ]}
        >
          ✓
        </Text>
      </View>
      <Text style={[styles.reqText, !ok && styles.reqTextMuted]}>{text}</Text>
    </View>
  );
}

function StrengthBars({ score }: { score: 0 | 1 | 2 | 3 | 4 }) {
  const barColors =
    score > 0
      ? STRENGTH_BAR_COLORS[score as 1 | 2 | 3 | 4]
      : Array(4).fill(colors.border);

  return (
    <View style={styles.barsRow}>
      {barColors.map((color, i) => (
        <View key={i} style={[styles.bar, { backgroundColor: color }]} />
      ))}
    </View>
  );
}

export function ChangePasswordScreen({ navigation }: any) {
  const dispatch = useAppDispatch();
  const { refetch } = useGetMeQuery();
  const [changePassword, { isLoading }] = useChangePasswordMutation();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const hints = useMemo(() => getPasswordHints(newPassword), [newPassword]);
  const strength = useMemo(
    () => getPasswordStrength(newPassword),
    [newPassword]
  );

  const confirmOk =
    confirmNewPassword.length > 0 && confirmNewPassword === newPassword;

  const canSubmit = oldPassword.length > 0 && hints.minLen && confirmOk;

  const onSubmit = async () => {
    if (!canSubmit) return;

    try {
      await changePassword({
        oldPassword,
        newPassword,
      }).unwrap();

      const refreshed = await refetch();
      const me = refreshed.data;

      if (me) {
        dispatch(setUser(mapMeToAuthUser(me)));
      }

      setOldPassword("");
      setNewPassword("");
      setConfirmNewPassword("");

      Alert.alert("Succes", "Parola a fost schimbată cu succes.");
    } catch (error: any) {
      let message = "Schimbarea parolei a eșuat. Încearcă din nou.";

      if (error?.data?.message) {
        if (Array.isArray(error.data.message)) {
          message = error.data.message.join("\n");
        } else {
          message = error.data.message;
        }
      }

      Alert.alert("Eroare", message);
    }
  };

  return (
    <Screen>
      <FormScreen>
        <View style={styles.headerBlock}>
          <Text style={styles.title}>Schimbă parola</Text>
          <Text style={styles.subtitle}>Securizează-ți contul</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Cerințe parolă</Text>

          <RequirementRow ok={hints.minLen} text="Minim 8 caractere" />

          <RequirementRow
            ok={hints.hasUpper && hints.hasDigit}
            text="O literă mare și o cifră"
          />

          <RequirementRow
            ok={hints.hasSpecial}
            text="Un caracter special (recomandat)"
          />
        </View>

        <AppInput
          label="Parola curentă"
          value={oldPassword}
          onChangeText={setOldPassword}
          placeholder="••••••••"
          secureTextEntry
        />

        <AppInput
          label="Parola nouă"
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="••••••••"
          secureTextEntry
        />

        {newPassword.length > 0 && (
          <View>
            <StrengthBars score={strength.score} />
            <Text
              style={[
                styles.strengthText,
                { color: STRENGTH_COLOR[strength.label as Strength] },
              ]}
            >
              Putere: {strength.label}
            </Text>
          </View>
        )}

        <AppInput
          label="Confirmă parola nouă"
          value={confirmNewPassword}
          onChangeText={setConfirmNewPassword}
          placeholder="••••••••"
          secureTextEntry
        />

        {!confirmOk && confirmNewPassword.length > 0 && (
          <Text style={styles.errorText}>Parolele nu coincid.</Text>
        )}

        <AppButton
          title={isLoading ? "Se salvează..." : "Salvează parola"}
          onPress={onSubmit}
          disabled={!canSubmit || isLoading}
        />

        <View style={styles.bottomLine}>
          <Pressable onPress={() => navigation.goBack()}>
            <Text style={styles.bottomLink}>Înapoi</Text>
          </Pressable>
        </View>
      </FormScreen>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerBlock: {
    gap: 2,
  },
  title: {
    fontFamily: "Fraunces_300Light",
    fontSize: 28,
    color: colors.ink,
    lineHeight: 34,
  },
  subtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
  },

  card: {
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: colors.ink,
    marginBottom: 10,
  },

  reqRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  reqIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  reqIconOk: {
    borderColor: colors.sageDark,
  },
  reqIconOff: {
    borderColor: colors.border,
  },
  reqIconText: {
    fontSize: 9,
    lineHeight: 11,
  },
  reqIconTextOk: {
    color: colors.sageDark,
  },
  reqIconTextOff: {
    color: colors.border,
  },
  reqText: {
    fontFamily: "DMSans_400Regular",
    color: colors.inkSoft,
    fontSize: 13,
  },
  reqTextMuted: {
    opacity: 0.6,
  },

  barsRow: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 4,
  },
  bar: {
    height: 4,
    flex: 1,
    borderRadius: 999,
  },
  strengthText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
  },

  errorText: {
    fontFamily: "DMSans_400Regular",
    color: colors.danger,
    fontSize: 12,
  },

  bottomLine: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 4,
  },
  bottomLink: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: colors.sageDark,
  },
});