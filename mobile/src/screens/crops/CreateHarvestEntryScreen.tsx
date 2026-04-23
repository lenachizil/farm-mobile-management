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
import { useOfflineSync } from "../../features/sync/OfflineSyncProvider";
import {
	createClientOperationId,
	enqueueOfflineOperation,
	isLikelyNetworkError,
} from "../../features/sync/offlineSync";

export function CreateHarvestEntryScreen({ navigation, route }: any) {
	const { cropId } = route.params;

	const {
		data: crop,
		isLoading: isCropLoading,
		isError,
	} = useGetCropByIdQuery(cropId);
	const [createHarvestEntry, { isLoading }] = useCreateHarvestEntryMutation();
	const { isOnline, refreshPendingCount } = useOfflineSync();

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

	const queueHarvestEntry = async (payload: {
		quantity: number;
		harvestDate: string;
		qualityGrade?: string;
		notes?: string;
		clientOperationId: string;
	}) => {
		await enqueueOfflineOperation({
			operationType: "harvest_entry_create",
			endpoint: `/crops/${cropId}/harvest-entries`,
			method: "POST",
			payload,
			clientOperationId: payload.clientOperationId,
		});
		await refreshPendingCount();

		Alert.alert("Salvat offline", "Înregistrarea a fost salvată local și va fi sincronizată la reconectare.", [
			{
				text: "OK",
				onPress: () => navigation.goBack(),
			},
		]);
	};

	const onSubmit = async () => {
		if (!canSubmit || !harvestDate) return;

		const clientOperationId = createClientOperationId();
		const payload = {
			quantity,
			harvestDate: formatDateToIso(harvestDate),
			qualityGrade: qualityGrade.trim() || undefined,
			notes: notes.trim() || undefined,
			clientOperationId,
		};

		if (!isOnline) {
			await queueHarvestEntry(payload);
			return;
		}

		try {
			await createHarvestEntry({
				cropId,
				data: payload,
			}).unwrap();

			Alert.alert("Succes", "Înregistrarea de recoltă a fost creată.", [
				{
					text: "OK",
					onPress: () => navigation.goBack(),
				},
			]);
		} catch (error: any) {
			if (isLikelyNetworkError(error)) {
				await queueHarvestEntry(payload);
				return;
			}

			let message = "Crearea înregistrării a eșuat.";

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
					<Text style={styles.title}>Recoltă nouă</Text>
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
					title={isLoading ? "Se creează..." : "Creează înregistrarea"}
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
