import React, { useEffect, useMemo, useState } from "react";
import {
	Alert,
	Pressable,
	StyleSheet,
	Text,
	TextInput,
	View,
} from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppButton } from "../../components/ui/AppButton";
import { AppInput } from "../../components/ui/AppInput";
import { DateField } from "../../components/ui/DateField";
import { SelectField } from "../../components/ui/SelectField";
import { colors } from "../../theme/colors";
import {
	useGetCropLogByIdQuery,
	useUpdateCropLogMutation,
} from "../../features/crops/cropApi";
import {
	CROP_LOG_TYPE_OPTIONS,
	formatDateToIso,
	parseDate,
} from "../../features/crops/cropDisplay";
import type { CropLogType } from "../../features/crops/cropTypes";

function parseNumericValue(raw: string): number | null | undefined {
	const trimmed = raw.trim();
	if (!trimmed) return null;

	const value = Number(trimmed.replace(",", "."));
	if (Number.isNaN(value)) return undefined;

	return value;
}

export function EditCropLogScreen({ navigation, route }: any) {
	const { logId, cropId } = route.params;

	const {
		data: log,
		isLoading: isLogLoading,
		isError,
	} = useGetCropLogByIdQuery(logId);
	const [updateCropLog, { isLoading }] = useUpdateCropLogMutation();

	const [type, setType] = useState<CropLogType | null>(null);
	const [title, setTitle] = useState("");
	const [eventDate, setEventDate] = useState<Date | null>(null);
	const [numericValueRaw, setNumericValueRaw] = useState("");
	const [unit, setUnit] = useState("");
	const [description, setDescription] = useState("");

	useEffect(() => {
		if (!log) return;

		setType(log.type);
		setTitle(log.title);
		setEventDate(parseDate(log.eventDate));
		setNumericValueRaw(log.numericValue !== null ? String(log.numericValue) : "");
		setUnit(log.unit ?? "");
		setDescription(log.description ?? "");
	}, [log]);

	const numericValue = useMemo(
		() => parseNumericValue(numericValueRaw),
		[numericValueRaw],
	);
	const logTypeOptions = CROP_LOG_TYPE_OPTIONS.map((item) => ({
		id: item.value,
		label: item.label,
	}));

	if (isLogLoading) {
		return (
			<Screen>
				<FormScreen>
					<Text style={styles.subtitle}>Se încarcă datele logului...</Text>
				</FormScreen>
			</Screen>
		);
	}

	if (isError || !log) {
		return (
			<Screen>
				<FormScreen>
					<Text style={styles.subtitle}>Logul nu a putut fi încărcat.</Text>
					<View style={styles.bottomLine}>
						<Pressable onPress={() => navigation.goBack()}>
							<Text style={styles.bottomLink}>Înapoi</Text>
						</Pressable>
					</View>
				</FormScreen>
			</Screen>
		);
	}

	const eventDateIso = eventDate ? formatDateToIso(eventDate) : null;
	const resolvedCropId = cropId ?? log.cropId;

	const isDirty =
		type !== log.type ||
		title.trim() !== log.title ||
		eventDateIso !== log.eventDate.slice(0, 10) ||
		numericValue !== log.numericValue ||
		(unit.trim() || "") !== (log.unit ?? "") ||
		(description.trim() || "") !== (log.description ?? "");

	const canSubmit =
		isDirty &&
		type !== null &&
		title.trim().length > 0 &&
		eventDate !== null &&
		numericValue !== undefined &&
		!isLoading;

	const onSubmit = async () => {
		if (!canSubmit || !type || !eventDate || !resolvedCropId) return;

		try {
			await updateCropLog({
				logId,
				cropId: resolvedCropId,
				data: {
					type,
					title: title.trim(),
					eventDate: formatDateToIso(eventDate),
					numericValue: numericValue === null ? undefined : numericValue,
					unit: unit.trim() || undefined,
					description: description.trim() || undefined,
				},
			}).unwrap();

			Alert.alert("Succes", "Logul a fost actualizat.", [
				{
					text: "OK",
					onPress: () => navigation.replace("CropDetails", { cropId: resolvedCropId }),
				},
			]);
		} catch (error: any) {
			let message = "Actualizarea logului a eșuat.";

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
				<View>
					<Text style={styles.title}>Editează înregistrarea</Text>
					<Text style={styles.subtitle}>{log.title}</Text>
				</View>

				<SelectField
					label="Tip log"
					value={type}
					options={logTypeOptions}
					onChange={(value) => setType(value as CropLogType)}
					placeholder="Selectează tipul"
				/>

				<AppInput
					label="Titlu"
					value={title}
					onChangeText={setTitle}
					placeholder="ex. Fertilizare foliară"
				/>

				<DateField
					label="Data evenimentului"
					value={eventDate}
					onChange={setEventDate}
					maximumDate={new Date()}
				/>

				<View style={styles.row2}>
					<View style={styles.col}>
						<AppInput
							label="Valoare numerică"
							value={numericValueRaw}
							onChangeText={setNumericValueRaw}
							placeholder="opțional"
							keyboardType="decimal-pad"
						/>
					</View>
					<View style={styles.col}>
						<AppInput
							label="Unitate"
							value={unit}
							onChangeText={setUnit}
							placeholder="kg, L, mm"
						/>
					</View>
				</View>

				<View style={styles.notesGroup}>
					<Text style={styles.notesLabel}>Descriere</Text>
					<TextInput
						value={description}
						onChangeText={setDescription}
						placeholder="Detalii despre intervenție"
						placeholderTextColor={colors.muted}
						multiline
						textAlignVertical="top"
						style={styles.notesInput}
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
	row2: {
		flexDirection: "row",
		gap: 12,
	},
	col: {
		flex: 1,
	},
	notesGroup: {
		gap: 6,
	},
	notesLabel: {
		fontFamily: "DMSans_500Medium",
		fontSize: 13,
		color: colors.inkSoft,
	},
	notesInput: {
		minHeight: 112,
		borderRadius: 14,
		borderWidth: 1.5,
		borderColor: colors.border,
		backgroundColor: colors.warmWhite,
		paddingHorizontal: 14,
		paddingVertical: 12,
		fontFamily: "DMSans_400Regular",
		fontSize: 14,
		color: colors.ink,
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
