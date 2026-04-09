import React, { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { DateField } from "../../components/ui/DateField";
import { SelectField } from "../../components/ui/SelectField";
import { colors } from "../../theme/colors";
import { useAppSelector } from "../../store/hooks";
import { useGetEmployeesQuery } from "../../features/employees/employeeApi";
import {
  useCreateTaskMutation,
  useGetTaskByIdQuery,
  useUpdateTaskMutation,
} from "../../features/tasks/taskApi";

function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDate(value: string | null) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function TaskFormScreen({ navigation, route }: any) {
  const mode: "create" | "edit" = route.params?.mode ?? "create";
  const taskId: string | undefined = route.params?.taskId;
  const preselectedAssignedToId: string | undefined = route.params?.assignedToId;

  const user = useAppSelector((state) => state.auth.user);
  const isOwner = user?.role === "OWNER";

  const { data: task, isLoading: isTaskLoading } = useGetTaskByIdQuery(taskId!, {
    skip: mode !== "edit" || !taskId,
  });

  const { data: employees = [], isLoading: isEmployeesLoading } =
    useGetEmployeesQuery(undefined, {
      skip: !isOwner,
      refetchOnMountOrArgChange: true,
    });

  const [createTask, { isLoading: isCreating }] = useCreateTaskMutation();
  const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedToId, setAssignedToId] = useState<string | null>(null);
  const [dueDate, setDueDate] = useState<Date | null>(null);

  useEffect(() => {
    if (mode !== "edit" || !task) return;

    setTitle(task.title);
    setDescription(task.description ?? "");
    setAssignedToId(task.assignedToId);
    setDueDate(parseDate(task.dueDate));
  }, [mode, task]);

  useEffect(() => {
    if (mode !== "create" || !preselectedAssignedToId) return;
    setAssignedToId(preselectedAssignedToId);
  }, [mode, preselectedAssignedToId]);

  const employeeOptions = useMemo(
    () =>
      employees.map((item) => ({
        id: item.id,
        label: `${item.firstName} ${item.lastName}`,
      })),
    [employees],
  );

  const canSubmit =
    title.trim().length > 0 &&
    assignedToId !== null &&
    !isCreating &&
    !isUpdating &&
    !isTaskLoading &&
    !isEmployeesLoading;

  const onSubmit = async () => {
    if (!canSubmit || !assignedToId) return;

    try {
      if (mode === "edit" && taskId) {
        await updateTask({
          id: taskId,
          data: {
            assignedToId,
            title: title.trim(),
            description: description.trim() || undefined,
            dueDate: dueDate ? toIsoDate(dueDate) : null,
          },
        }).unwrap();

        Alert.alert("Succes", "Sarcina a fost actualizată.", [
          { text: "OK", onPress: () => navigation.goBack() },
        ]);
        return;
      }

      await createTask({
        assignedToId,
        title: title.trim(),
        description: description.trim() || undefined,
        dueDate: dueDate ? toIsoDate(dueDate) : undefined,
      }).unwrap();

      Alert.alert("Succes", "Sarcina a fost creată.", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert(
        "Eroare",
        error?.data?.message || "Nu am putut salva sarcina.",
      );
    }
  };

  if (mode === "edit" && isTaskLoading) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.emptyText}>Se încarcă sarcina...</Text>
        </View>
      </Screen>
    );
  }

  if (!isOwner) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.emptyText}>
            Doar proprietarul poate crea sau edita sarcini.
          </Text>
        </View>
      </Screen>
    );
  }

  const hasEmployees = employeeOptions.length > 0;

  return (
    <Screen>
      <FormScreen>
        <View>
          <Text style={styles.title}>
            {mode === "edit" ? "Editează sarcina" : "Sarcină nouă"}
          </Text>
          <Text style={styles.subtitle}>
            {mode === "edit"
              ? "Actualizează detaliile și destinatarul sarcinii"
              : "Creează o sarcină personală pentru un angajat"}
          </Text>
        </View>

        {!isEmployeesLoading && !hasEmployees && (
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>
              Nu există angajați activi. Creează mai întâi un angajat.
            </Text>
            <Pressable
              onPress={() =>
                navigation.getParent()?.navigate("Fermă", {
                  screen: "Employees",
                })
              }
            >
              <Text style={styles.warningLink}>Vezi angajații</Text>
            </Pressable>
          </View>
        )}

        <AppInput
          label="Titlu"
          value={title}
          onChangeText={setTitle}
          placeholder="ex. Verifică adăpostul"
        />

        <AppInput
          label="Descriere (opțional)"
          value={description}
          onChangeText={setDescription}
          placeholder="Detalii utile pentru angajat"
          multiline
          numberOfLines={4}
        />

        <SelectField
          label="Atribuită lui"
          value={assignedToId}
          options={employeeOptions}
          onChange={setAssignedToId}
          placeholder="Selectează angajatul"
        />

        <DateField
          label="Termen limită"
          value={dueDate}
          onChange={setDueDate}
          placeholder="Fără termen"
          maximumDate={new Date(2100, 0, 1)}
        />

        {dueDate ? (
          <Pressable onPress={() => setDueDate(null)}>
            <Text style={styles.clearDate}>Șterge termenul</Text>
          </Pressable>
        ) : null}

        <AppButton
          title={
            isCreating || isUpdating
              ? "Se salvează..."
              : mode === "edit"
                ? "Salvează sarcina"
                : "Creează sarcina"
          }
          onPress={onSubmit}
          disabled={!canSubmit || !hasEmployees}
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
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
    textAlign: "center",
    paddingHorizontal: 24,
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

  warningBox: {
    backgroundColor: "#FFF7ED",
    borderWidth: 1,
    borderColor: "#FED7AA",
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  warningText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.inkSoft,
  },
  warningLink: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: colors.sageDark,
  },

  clearDate: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 12,
    color: colors.danger,
    marginTop: -6,
  },

  bottomLine: {
    marginTop: 6,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  bottomLink: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: colors.sageDark,
  },
});
