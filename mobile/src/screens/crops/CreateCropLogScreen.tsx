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
import { SelectField } from "../../components/ui/SelectField";
import { colors } from "../../theme/colors";
import {
	useCreateCropLogMutation,
	useGetCropByIdQuery,
} from "../../features/crops/cropApi";
import {
	CROP_LOG_TYPE_OPTIONS,
	formatDateToIso,
} from "../../features/crops/cropDisplay";
import type { CropLogType } from "../../features/crops/cropTypes";
import { useOfflineSync } from "../../features/sync/OfflineSyncProvider";
import {
	createClientOperationId,
	enqueueOfflineOperation,
	isLikelyNetworkError,
} from "../../features/sync/offlineSync";

function parseNumericValue(raw: string): number | null | undefined {
	const trimmed = raw.trim();
	if (!trimmed) return null;

	const value = Number(trimmed.replace(",", "."));
	if (Number.isNaN(value)) return undefined;

	return value;
}

export function CreateCropLogScreen({ navigation, route }: any) {
	const { cropId } = route.params;

	const {
		data: crop,
		isLoading: isCropLoading,
		isError,
	} = useGetCropByIdQuery(cropId);
	const [createCropLog, { isLoading }] = useCreateCropLogMutation();
	const { isOnline, refreshPendingCount } = useOfflineSync();

	const [type, setType] = useState<CropLogType | null>(null);
	const [title, setTitle] = useState("");
	const [eventDate, setEventDate] = useState<Date | null>(new Date());
	const [numericValueRaw, setNumericValueRaw] = useState("");
	const [unit, setUnit] = useState("");
	const [description, setDescription] = useState("");

	const numericValue = useMemo(
		() => parseNumericValue(numericValueRaw),
		[numericValueRaw],
	);
	const logTypeOptions = CROP_LOG_TYPE_OPTIONS.map((item) => ({
		id: item.value,
		label: item.label,
	}));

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
		type !== null &&
		title.trim().length > 0 &&
		eventDate !== null &&
		numericValue !== undefined &&
		!isLoading;

	const queueCropLog = async (payload: {
		type: CropLogType;
		title: string;
		eventDate: string;
		numericValue?: number;
		unit?: string;
		description?: string;
		clientOperationId: string;
	}) => {
		await enqueueOfflineOperation({
			operationType: "crop_log_create",
			endpoint: `/crops/${cropId}/logs`,
			method: "POST",
			payload,
			clientOperationId: payload.clientOperationId,
		});
		await refreshPendingCount();

		Alert.alert("Salvat offline", "Logul a fost salvat local și va fi sincronizat la reconectare.", [
			{
				text: "OK",
				onPress: () => navigation.goBack(),
			},
		]);
	};

	const onSubmit = async () => {
		if (!canSubmit || !type || !eventDate) return;

		const clientOperationId = createClientOperationId();
		const payload = {
			type,
			title: title.trim(),
			eventDate: formatDateToIso(eventDate),
			numericValue: numericValue === null ? undefined : numericValue,
			unit: unit.trim() || undefined,
			description: description.trim() || undefined,
			clientOperationId,
		};

		if (!isOnline) {
			await queueCropLog(payload);
			return;
		}

		try {
			await createCropLog({
				cropId,
				data: payload,
			}).unwrap();

			Alert.alert("Succes", "Logul a fost creat.", [
				{
					text: "OK",
					onPress: () => navigation.goBack(),
				},
			]);
		} catch (error: any) {
			if (isLikelyNetworkError(error)) {
				await queueCropLog(payload);
				return;
			}

			let message = "Crearea logului a eșuat.";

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
					<Text style={styles.title}>Înregistrare nouă</Text>
					<Text style={styles.subtitle}>{crop.name}</Text>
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
