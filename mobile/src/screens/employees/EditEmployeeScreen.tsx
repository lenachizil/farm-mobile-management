import React, { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppButton } from "../../components/ui/AppButton";
import { colors } from "../../theme/colors";

import {
  useGetEmployeeByIdQuery,
  useUpdateEmployeeMutation,
} from "../../features/employees/employeeApi";
import { useGetMySubdivisionsQuery } from "../../features/subdivisions/subdivisionApi";

function getInitials(firstName: string, lastName: string) {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
}

function SubdivisionPicker({
  value,
  onChange,
  subdivisions,
}: {
  value: string | null;
  onChange: (id: string) => void;
  subdivisions: { id: string; name: string }[];
}) {
  const [open, setOpen] = useState(false);
  const selected = subdivisions.find((s) => s.id === value);

  return (
    <View style={pickerStyles.wrap}>
      <Text style={pickerStyles.label}>Sector asignat</Text>
      <Pressable
        style={pickerStyles.trigger}
        onPress={() => setOpen((p) => !p)}
      >
        <Text
          style={[
            pickerStyles.triggerText,
            !selected && pickerStyles.placeholder,
          ]}
        >
          {selected ? selected.name : "Selectează sectorul"}
        </Text>
        <MaterialCommunityIcons
          name={open ? "chevron-up" : "chevron-right"}
          size={18}
          color={colors.inkPale}
        />
      </Pressable>

      {open && (
        <View style={pickerStyles.dropdown}>
          {subdivisions.map((sub, index) => (
            <React.Fragment key={sub.id}>
              <Pressable
                style={({ pressed }) => [
                  pickerStyles.option,
                  pressed && pickerStyles.optionPressed,
                  sub.id === value && pickerStyles.optionSelected,
                ]}
                onPress={() => {
                  onChange(sub.id);
                  setOpen(false);
                }}
              >
                <Text
                  style={[
                    pickerStyles.optionText,
                    sub.id === value && pickerStyles.optionTextSelected,
                  ]}
                >
                  {sub.name}
                </Text>
                {sub.id === value && (
                  <MaterialCommunityIcons
                    name="check"
                    size={16}
                    color={colors.sage}
                  />
                )}
              </Pressable>
              {index < subdivisions.length - 1 && (
                <View style={pickerStyles.divider} />
              )}
            </React.Fragment>
          ))}
        </View>
      )}
    </View>
  );
}

export function EditEmployeeScreen({ navigation, route }: any) {
  const { employeeId } = route.params;

  const {
    data: employee,
    isLoading: isEmployeeLoading,
    isError,
  } = useGetEmployeeByIdQuery(employeeId);

  const { data: subdivisions = [], isLoading: isSubdivisionsLoading } =
    useGetMySubdivisionsQuery(
      { activeOnly: true },
      {
        refetchOnMountOrArgChange: true,
      }
    );

  const [updateEmployee, { isLoading }] = useUpdateEmployeeMutation();

  const [subdivisionId, setSubdivisionId] = useState<string | null>(null);
  const [isActive, setIsActive] = useState<boolean>(true);

  useEffect(() => {
    if (!employee) return;
    setSubdivisionId(employee.subdivisionId ?? null);
    setIsActive(employee.isActive);
  }, [employee]);

  if (isEmployeeLoading || isSubdivisionsLoading) {
    return (
      <Screen>
        <FormScreen>
          <Text style={styles.subtitle}>Se încarcă datele angajatului...</Text>
        </FormScreen>
      </Screen>
    );
  }

  if (isError || !employee) {
    return (
      <Screen>
        <FormScreen>
          <Text style={styles.subtitle}>Angajatul nu a putut fi încărcat.</Text>

          <View style={styles.bottomLine}>
            <Pressable onPress={() => navigation.goBack()}>
              <Text style={styles.bottomLink}>Înapoi</Text>
            </Pressable>
          </View>
        </FormScreen>
      </Screen>
    );
  }

  const subdivisionOptions = subdivisions.map((s) => ({
    id: s.id,
    name: s.name,
  }));

  const isDirty =
    subdivisionId !== employee.subdivisionId || isActive !== employee.isActive;

  const canSubmit = subdivisionId !== null && isDirty && !isLoading;

  const onSubmit = async () => {
    if (!canSubmit || !subdivisionId) return;

    try {
      await updateEmployee({
        id: employee.id,
        subdivisionId,
        isActive,
      }).unwrap();

      Alert.alert("Succes", "Angajatul a fost actualizat.", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      let message = "Actualizarea angajatului a eșuat.";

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
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Editează angajatul</Text>
            <Text style={styles.subtitle}>
              {employee.firstName} {employee.lastName}
            </Text>
          </View>
        </View>

        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {getInitials(employee.firstName, employee.lastName)}
            </Text>
          </View>
        </View>

        <View style={styles.readonlyWrap}>
          <Text style={styles.readonlyLabel}>Prenume</Text>
          <View style={styles.readonlyField}>
            <Text style={styles.readonlyValue}>{employee.firstName}</Text>
            <MaterialCommunityIcons
              name="lock-outline"
              size={14}
              color={colors.inkPale}
            />
          </View>
        </View>

        <View style={styles.readonlyWrap}>
          <Text style={styles.readonlyLabel}>Nume</Text>
          <View style={styles.readonlyField}>
            <Text style={styles.readonlyValue}>{employee.lastName}</Text>
            <MaterialCommunityIcons
              name="lock-outline"
              size={14}
              color={colors.inkPale}
            />
          </View>
        </View>

        <View style={styles.readonlyWrap}>
          <Text style={styles.readonlyLabel}>Email</Text>
          <View style={styles.readonlyField}>
            <Text style={styles.readonlyValue}>{employee.email}</Text>
            <MaterialCommunityIcons
              name="lock-outline"
              size={14}
              color={colors.inkPale}
            />
          </View>
        </View>

        <SubdivisionPicker
          value={subdivisionId}
          onChange={setSubdivisionId}
          subdivisions={subdivisionOptions}
        />

        <View style={styles.toggleCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.toggleLabel}>Cont activ</Text>
            <Text style={styles.toggleHint}>
              Dezactivarea blochează accesul la aplicație
            </Text>
          </View>
          <Switch
            value={isActive}
            onValueChange={setIsActive}
            trackColor={{ false: colors.border, true: colors.sage }}
            thumbColor={colors.warmWhite}
          />
        </View>

        <AppButton
          title={isLoading ? "Se salvează..." : "Salvează modificările"}
          onPress={onSubmit}
          disabled={!canSubmit}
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
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  title: {
    fontFamily: "Fraunces_300Light",
    fontSize: 28,
    color: colors.ink,
    lineHeight: 34,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
  },

  avatarSection: {
    alignItems: "center",
    marginVertical: 4,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 24,
    color: colors.sageDark,
  },

  readonlyWrap: { gap: 6 },
  readonlyLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.inkSoft,
  },
  readonlyField: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    opacity: 0.7,
  },
  readonlyValue: {
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: colors.inkSoft,
  },

  toggleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  toggleLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.ink,
  },
  toggleHint: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 2,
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

const pickerStyles = StyleSheet.create({
  wrap: { gap: 6 },
  label: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.inkSoft,
  },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  triggerText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: colors.ink,
  },
  placeholder: { color: colors.inkPale },
  dropdown: {
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    overflow: "hidden",
    marginTop: -4,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  optionPressed: { backgroundColor: colors.border },
  optionSelected: { backgroundColor: "#EEF5F0" },
  optionText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: colors.ink,
  },
  optionTextSelected: {
    fontFamily: "DMSans_600SemiBold",
    color: colors.sageDark,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 14,
  },
});