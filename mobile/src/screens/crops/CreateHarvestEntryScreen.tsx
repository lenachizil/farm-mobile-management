import React, { useMemo, useState } from "react";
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
	useCreateHarvestEntryMutation,
	useGetCropByIdQuery,
} from "../../features/crops/cropApi";
import { formatDateToIso } from "../../features/crops/cropDisplay";

export function CreateHarvestEntryScreen({ navigation, route }: any) {
	const { cropId } = route.params;

	const {
		data: crop,
		isLoading: isCropLoading,
		isError,
	} = useGetCropByIdQuery(cropId);
	const [createHarvestEntry, { isLoading }] = useCreateHarvestEntryMutation();

	const [quantityRaw, setQuantityRaw] = useState("");
	const [harvestDate, setHarvestDate] = useState<Date | null>(new Date());
	const [qualityGrade, setQualityGrade] = useState("");
	const [notes, setNotes] = useState("");

	const quantity = useMemo(
		() => Number(quantityRaw.trim().replace(",", ".")),
		[quantityRaw],
	);

	if (isCropLoading) {
		return (
			<Screen>
				<FormScreen>
					<Text style={styles.subtitle}>Se încarcă datele culturii...</Text>
				</FormScreen>
			</Screen>
		);
	}

	if (isError || !crop) {
		return (
			<Screen>
				<FormScreen>
					<Text style={styles.subtitle}>Cultura nu a putut fi încărcată.</Text>
					<View style={styles.bottomLine}>
						<Pressable onPress={() => navigation.goBack()}>
							<Text style={styles.bottomLink}>Înapoi</Text>
						</Pressable>
					</View>
				</FormScreen>
			</Screen>
		);
	}

	const canSubmit =
		!Number.isNaN(quantity) &&
		quantity > 0 &&
		harvestDate !== null &&
		!isLoading;

	const onSubmit = async () => {
		if (!canSubmit || !harvestDate) return;

		try {
			await createHarvestEntry({
				cropId,
				data: {
					quantity,
					harvestDate: formatDateToIso(harvestDate),
					qualityGrade: qualityGrade.trim() || undefined,
					notes: notes.trim() || undefined,
				},
			}).unwrap();

			Alert.alert("Succes", "Entry-ul de recoltă a fost creat.", [
				{
					text: "OK",
					onPress: () => navigation.goBack(),
				},
			]);
		} catch (error: any) {
			let message = "Crearea entry-ului a eșuat.";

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
					<Text style={styles.title}>Entry recoltă nou</Text>
					<Text style={styles.subtitle}>{crop.name}</Text>
				</View>

				<AppInput
					label={`Cantitate (${crop.unit})`}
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
					title={isLoading ? "Se creează..." : "Creează entry"}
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
