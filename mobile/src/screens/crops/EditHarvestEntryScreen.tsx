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
import { colors } from "../../theme/colors";
import {
	useGetHarvestEntryByIdQuery,
	useUpdateHarvestEntryMutation,
} from "../../features/crops/cropApi";
import {
	formatDateToIso,
	parseDate,
} from "../../features/crops/cropDisplay";

export function EditHarvestEntryScreen({ navigation, route }: any) {
	const { entryId, cropId } = route.params;

	const {
		data: entry,
		isLoading: isEntryLoading,
		isError,
	} = useGetHarvestEntryByIdQuery(entryId);
	const [updateHarvestEntry, { isLoading }] = useUpdateHarvestEntryMutation();

	const [quantityRaw, setQuantityRaw] = useState("");
	const [harvestDate, setHarvestDate] = useState<Date | null>(null);
	const [qualityGrade, setQualityGrade] = useState("");
	const [notes, setNotes] = useState("");

	useEffect(() => {
		if (!entry) return;

		setQuantityRaw(String(entry.quantity));
		setHarvestDate(parseDate(entry.harvestDate));
		setQualityGrade(entry.qualityGrade ?? "");
		setNotes(entry.notes ?? "");
	}, [entry]);

	const quantity = useMemo(
		() => Number(quantityRaw.trim().replace(",", ".")),
		[quantityRaw],
	);

	if (isEntryLoading) {
		return (
			<Screen>
				<FormScreen>
					<Text style={styles.subtitle}>Se încarcă datele entry-ului...</Text>
				</FormScreen>
			</Screen>
		);
	}

	if (isError || !entry) {
		return (
			<Screen>
				<FormScreen>
					<Text style={styles.subtitle}>Entry-ul nu a putut fi încărcat.</Text>
					<View style={styles.bottomLine}>
						<Pressable onPress={() => navigation.goBack()}>
							<Text style={styles.bottomLink}>Înapoi</Text>
						</Pressable>
					</View>
				</FormScreen>
			</Screen>
		);
	}

	const harvestDateIso = harvestDate ? formatDateToIso(harvestDate) : null;
	const resolvedCropId = cropId ?? entry.cropId;

	const isDirty =
		quantity !== entry.quantity ||
		harvestDateIso !== entry.harvestDate.slice(0, 10) ||
		(qualityGrade.trim() || "") !== (entry.qualityGrade ?? "") ||
		(notes.trim() || "") !== (entry.notes ?? "");

	const canSubmit =
		isDirty &&
		!Number.isNaN(quantity) &&
		quantity > 0 &&
		harvestDate !== null &&
		!isLoading;

	const onSubmit = async () => {
		if (!canSubmit || !harvestDate || !resolvedCropId) return;

		try {
			await updateHarvestEntry({
				entryId,
				cropId: resolvedCropId,
				data: {
					quantity,
					harvestDate: formatDateToIso(harvestDate),
					qualityGrade: qualityGrade.trim() || undefined,
					notes: notes.trim() || undefined,
				},
			}).unwrap();

			Alert.alert("Succes", "Înregistrarea a fost actualizată.", [
				{
					text: "OK",
					onPress: () =>
						navigation.replace("CropDetails", {
							cropId: resolvedCropId,
						}),
				},
			]);
		} catch (error: any) {
			let message = "Actualizarea a eșuat.";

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
					<Text style={styles.subtitle}>Actualizează datele recoltării</Text>
				</View>

				<AppInput
					label="Cantitate"
					value={quantityRaw}
					onChangeText={setQuantityRaw}
					placeholder="ex. 1250"
					keyboardType="decimal-pad"
				/>

				<DateField
					label="Data recoltării"
					value={harvestDate}
					onChange={setHarvestDate}
					maximumDate={new Date()}
				/>

				<AppInput
					label="Calitate"
					value={qualityGrade}
					onChangeText={setQualityGrade}
					placeholder="ex. A"
				/>

				<View style={styles.notesGroup}>
					<Text style={styles.notesLabel}>Note</Text>
					<TextInput
						value={notes}
						onChangeText={setNotes}
						placeholder="Detalii recoltă"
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
