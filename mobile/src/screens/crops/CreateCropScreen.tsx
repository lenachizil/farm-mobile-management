import React, { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { DateField } from "../../components/ui/DateField";
import { SelectField } from "../../components/ui/SelectField";
import { colors } from "../../theme/colors";
import { useCreateCropMutation } from "../../features/crops/cropApi";
import { useGetAvailableSubdivisionsQuery } from "../../features/subdivisions/subdivisionApi";

function toApiDate(value: Date | null): string | undefined {
	if (!value) return undefined;

	const yyyy = value.getFullYear();
	const mm = String(value.getMonth() + 1).padStart(2, "0");
	const dd = String(value.getDate()).padStart(2, "0");
	return `${yyyy}-${mm}-${dd}`;
}

export function CreateCropScreen({ navigation }: any) {
	const [name, setName] = useState("");
	const [variety, setVariety] = useState("");
	const [seasonYear, setSeasonYear] = useState(String(new Date().getFullYear()));
	const [subdivisionId, setSubdivisionId] = useState<string | null>(null);

	const [plantedAt, setPlantedAt] = useState<Date | null>(new Date());
	const [expectedHarvestStart, setExpectedHarvestStart] = useState<Date | null>(null);
	const [expectedHarvestEnd, setExpectedHarvestEnd] = useState<Date | null>(null);

	const [area, setArea] = useState("");
	const [areaUnit, setAreaUnit] = useState("ha");
	const [unit, setUnit] = useState("kg");
	const [notes, setNotes] = useState("");

	const [createCrop, { isLoading }] = useCreateCropMutation();
	const { data: subdivisions = [] } = useGetAvailableSubdivisionsQuery(
		{ activeOnly: true },
		{ refetchOnMountOrArgChange: true },
	);

	const subdivisionOptions = useMemo(
		() => subdivisions.map((item) => ({ id: item.id, label: item.name })),
		[subdivisions],
	);

	const parsedSeasonYear = Number(seasonYear);
	const parsedArea = Number(area.replace(",", "."));

	const canSubmit =
		name.trim().length > 0 &&
		!!subdivisionId &&
		!Number.isNaN(parsedSeasonYear) &&
		parsedSeasonYear >= 2000 &&
		parsedSeasonYear <= 2100 &&
		!!plantedAt &&
		!Number.isNaN(parsedArea) &&
		parsedArea > 0 &&
		areaUnit.trim().length > 0 &&
		unit.trim().length > 0 &&
		!isLoading;

	const onSubmit = async () => {
		if (!canSubmit || !subdivisionId || !plantedAt) return;

		try {
			await createCrop({
				subdivisionId,
				name: name.trim(),
				variety: variety.trim() || undefined,
				seasonYear: parsedSeasonYear,
				plantedAt: toApiDate(plantedAt)!,
				expectedHarvestStart: toApiDate(expectedHarvestStart),
				expectedHarvestEnd: toApiDate(expectedHarvestEnd),
				area: parsedArea,
				areaUnit: areaUnit.trim(),
				unit: unit.trim(),
				notes: notes.trim() || undefined,
			}).unwrap();

			Alert.alert("Succes", "Cultura a fost creată.", [
				{
					text: "OK",
					onPress: () => navigation.goBack(),
				},
			]);
		} catch (error: any) {
			let message = "Crearea culturii a eșuat.";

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
					<Text style={styles.title}>Cultură nouă</Text>
					<Text style={styles.subtitle}>Adaugă un lot nou pentru sezon</Text>
				</View>

				<AppInput
					label="Denumire"
					value={name}
					onChangeText={setName}
					placeholder="ex. Grâu de toamnă"
				/>

				<AppInput
					label="Soi"
					value={variety}
					onChangeText={setVariety}
					placeholder="Opțional"
				/>

				<SelectField
					label="Subdiviziune"
					value={subdivisionId}
					options={subdivisionOptions}
					onChange={setSubdivisionId}
					placeholder={
						subdivisionOptions.length
							? "Selectează subdiviziunea"
							: "Nu există subdiviziuni active"
					}
				/>

				<AppInput
					label="An sezon"
					value={seasonYear}
					onChangeText={setSeasonYear}
					keyboardType="number-pad"
					placeholder="2026"
				/>

				<DateField
					label="Data plantării"
					value={plantedAt}
					onChange={setPlantedAt}
					maximumDate={new Date()}
				/>

				<DateField
					label="Start recoltare estimat"
					value={expectedHarvestStart}
					onChange={setExpectedHarvestStart}
				/>

				<DateField
					label="Final recoltare estimat"
					value={expectedHarvestEnd}
					onChange={setExpectedHarvestEnd}
				/>

				<View style={styles.row2}>
					<View style={styles.col}>
						<AppInput
							label="Suprafață"
							value={area}
							onChangeText={setArea}
							keyboardType="decimal-pad"
							placeholder="ex. 2.5"
						/>
					</View>
					<View style={styles.col}>
						<AppInput
							label="Unitate suprafață"
							value={areaUnit}
							onChangeText={setAreaUnit}
							placeholder="ha"
							autoCapitalize="none"
						/>
					</View>
				</View>

				<AppInput
					label="Unitate recoltă"
					value={unit}
					onChangeText={setUnit}
					placeholder="kg"
					autoCapitalize="none"
				/>

				<AppInput
					label="Note"
					value={notes}
					onChangeText={setNotes}
					placeholder="Opțional"
				/>

				<AppButton
					title={isLoading ? "Se creează..." : "Creează cultura"}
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
	col: { flex: 1 },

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
