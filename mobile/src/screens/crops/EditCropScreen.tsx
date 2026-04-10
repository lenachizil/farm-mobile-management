import React, { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { DateField } from "../../components/ui/DateField";
import { SelectField } from "../../components/ui/SelectField";
import { colors } from "../../theme/colors";
import { useGetMeQuery } from "../../features/auth/authApi";
import {
	useGetCropByIdQuery,
	useArchiveCropMutation,
	useUpdateCropMutation,
} from "../../features/crops/cropApi";
import {
	formatDateToIso,
	parseDate,
} from "../../features/crops/cropDisplay";
import { useGetMySubdivisionsQuery } from "../../features/subdivisions/subdivisionApi";

export function EditCropScreen({ navigation, route }: any) {
	const { cropId } = route.params;
	const { data: me } = useGetMeQuery();

	const { data: crop, isLoading: isCropLoading, isError } = useGetCropByIdQuery(cropId);
	const { data: subdivisions = [] } = useGetMySubdivisionsQuery(
		{ activeOnly: true },
		{ refetchOnMountOrArgChange: true },
	);

	const [updateCrop, { isLoading }] = useUpdateCropMutation();
	const [archiveCrop, { isLoading: isArchiving }] = useArchiveCropMutation();

	const [name, setName] = useState("");
	const [variety, setVariety] = useState("");
	const [seasonYear, setSeasonYear] = useState("");
	const [subdivisionId, setSubdivisionId] = useState<string | null>(null);
	const [plantedAt, setPlantedAt] = useState<Date | null>(null);
	const [expectedHarvestStart, setExpectedHarvestStart] = useState<Date | null>(null);
	const [expectedHarvestEnd, setExpectedHarvestEnd] = useState<Date | null>(null);
	const [actualHarvestEnd, setActualHarvestEnd] = useState<Date | null>(null);
	const [area, setArea] = useState("");
	const [areaUnit, setAreaUnit] = useState("");
	const [unit, setUnit] = useState("");
	const [notes, setNotes] = useState("");

	useEffect(() => {
		if (!crop) return;

		setName(crop.name);
		setVariety(crop.variety ?? "");
		setSeasonYear(String(crop.seasonYear));
		setSubdivisionId(crop.subdivisionId);
		setPlantedAt(parseDate(crop.plantedAt));
		setExpectedHarvestStart(parseDate(crop.expectedHarvestStart));
		setExpectedHarvestEnd(parseDate(crop.expectedHarvestEnd));
		setActualHarvestEnd(parseDate(crop.actualHarvestEnd));
		setArea(String(crop.area));
		setAreaUnit(crop.areaUnit);
		setUnit(crop.unit);
		setNotes(crop.notes ?? "");
	}, [crop]);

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

	const subdivisionOptions = useMemo(() => {
		const items = subdivisions.map((item) => ({ id: item.id, label: item.name }));

		if (
			crop.subdivision?.name &&
			!items.some((item) => item.id === crop.subdivisionId)
		) {
			return [{ id: crop.subdivisionId, label: crop.subdivision.name }, ...items];
		}

		return items;
	}, [subdivisions, crop.subdivision?.name, crop.subdivisionId]);

	const parsedSeasonYear = Number(seasonYear);
	const parsedArea = Number(area.replace(",", "."));
	const plantedAtIso = plantedAt ? formatDateToIso(plantedAt) : null;
	const expectedStartIso = expectedHarvestStart
		? formatDateToIso(expectedHarvestStart)
		: null;
	const expectedEndIso = expectedHarvestEnd
		? formatDateToIso(expectedHarvestEnd)
		: null;
	const actualEndIso = actualHarvestEnd ? formatDateToIso(actualHarvestEnd) : null;

	const isDirty =
		name.trim() !== crop.name ||
		(variety.trim() || "") !== (crop.variety ?? "") ||
		parsedSeasonYear !== crop.seasonYear ||
		subdivisionId !== crop.subdivisionId ||
		plantedAtIso !== crop.plantedAt.slice(0, 10) ||
		expectedStartIso !== (crop.expectedHarvestStart?.slice(0, 10) ?? null) ||
		expectedEndIso !== (crop.expectedHarvestEnd?.slice(0, 10) ?? null) ||
		actualEndIso !== (crop.actualHarvestEnd?.slice(0, 10) ?? null) ||
		parsedArea !== crop.area ||
		areaUnit.trim() !== crop.areaUnit ||
		unit.trim() !== crop.unit ||
		(notes.trim() || "") !== (crop.notes ?? "");

	const canSubmit =
		isDirty &&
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

	const canArchive = me?.role === "OWNER" && crop.status !== "ARCHIVED";

	const onSubmit = async () => {
		if (!canSubmit || !subdivisionId || !plantedAt) return;

		try {
			await updateCrop({
				cropId,
				data: {
					subdivisionId,
					name: name.trim(),
					variety: variety.trim() || undefined,
					seasonYear: parsedSeasonYear,
					plantedAt: plantedAtIso!,
					expectedHarvestStart: expectedStartIso ?? undefined,
					expectedHarvestEnd: expectedEndIso ?? undefined,
					actualHarvestEnd: actualEndIso ?? undefined,
					area: parsedArea,
					areaUnit: areaUnit.trim(),
					unit: unit.trim(),
					notes: notes.trim() || undefined,
				},
			}).unwrap();

			Alert.alert("Succes", "Cultura a fost actualizată.", [
				{
					text: "OK",
					onPress: () => navigation.replace("CropDetails", { cropId }),
				},
			]);
		} catch (error: any) {
			let message = "Actualizarea culturii a eșuat.";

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

	const onArchive = () => {
		if (!canArchive || isArchiving) {
			return;
		}

		Alert.alert("Arhivează cultura", "Cultura va fi scoasă din lista activă.", [
			{ text: "Anulează", style: "cancel" },
			{
				text: isArchiving ? "Se arhivează..." : "Arhivează",
				style: "destructive",
				onPress: async () => {
					try {
						await archiveCrop(crop.id).unwrap();
						Alert.alert("Succes", "Cultura a fost arhivată.", [
							{
								text: "OK",
								onPress: () => navigation.navigate("CropsList"),
							},
						]);
					} catch (error: any) {
						let message = "Arhivarea culturii a eșuat.";

						if (error?.data?.message) {
							if (Array.isArray(error.data.message)) {
								message = error.data.message.join("\n");
							} else {
								message = error.data.message;
							}
						}

						Alert.alert("Eroare", message);
					}
				},
			},
		]);
	};

	return (
		<Screen>
			<FormScreen>
				<View>
					<Text style={styles.title}>Editează cultura</Text>
					<Text style={styles.subtitle}>Actualizează detaliile culturii</Text>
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
					label="Planificare început recoltare"
					value={expectedHarvestStart}
					onChange={setExpectedHarvestStart}
				/>

				<DateField
					label="Planificare sfârșit recoltare"
					value={expectedHarvestEnd}
					onChange={setExpectedHarvestEnd}
				/>

				<DateField
					label="Data efectivă de final recoltare"
					value={actualHarvestEnd}
					onChange={setActualHarvestEnd}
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
					title={isLoading ? "Se salvează..." : "Salvează modificările"}
					onPress={onSubmit}
					disabled={!canSubmit}
				/>

				{canArchive ? (
					<Pressable
						style={({ pressed }) => [
							styles.archiveBtn,
							pressed && !isArchiving && styles.archiveBtnPressed,
							isArchiving && styles.archiveBtnDisabled,
						]}
						onPress={onArchive}
						disabled={isArchiving}
					>
						<MaterialCommunityIcons name="archive-outline" size={16} color={colors.danger} />
						<Text style={styles.archiveText}>
							{isArchiving ? "Se arhivează..." : "Arhivează cultura"}
						</Text>
					</Pressable>
				) : null}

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
	archiveBtn: {
		height: 50,
		borderRadius: 16,
		borderWidth: 1,
		borderColor: "#E7B4B1",
		backgroundColor: "#FFF4F3",
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 6,
		marginTop: 4,
	},
	archiveBtnPressed: {
		opacity: 0.86,
	},
	archiveBtnDisabled: {
		opacity: 0.6,
	},
	archiveText: {
		fontFamily: "DMSans_600SemiBold",
		fontSize: 14,
		color: colors.danger,
	},
});
