import React from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { colors } from "../../theme/colors";
import { useGetMeQuery } from "../../features/auth/authApi";
import {
	useDeleteCropLogMutation,
	useDeleteHarvestEntryMutation,
	useGetCropByIdQuery,
	useGetCropLogsQuery,
	useGetHarvestEntriesQuery,
} from "../../features/crops/cropApi";
import { CROP_LOG_TYPE_LABEL, CROP_STATUS_LABEL, formatDate } from "../../features/crops/cropDisplay";

function formatQuantity(value: number) {
	return value.toLocaleString("ro-RO", { maximumFractionDigits: 2 });
}

function DetailRow({ label, value }: { label: string; value: string }) {
	return (
		<View style={styles.detailRow}>
			<Text style={styles.detailLabel}>{label}</Text>
			<Text style={styles.detailValue}>{value}</Text>
		</View>
	);
}

function getLogIcon(type: string): keyof typeof MaterialCommunityIcons.glyphMap {
	switch (type) {
		case "IRRIGATION":
			return "water-outline";
		case "FERTILIZATION":
			return "spray-bottle";
		case "SPRAYING":
			return "weather-partly-rainy";
		case "INSPECTION":
			return "clipboard-text-search-outline";
		case "HARVEST_NOTE":
			return "notebook-outline";
		case "PLANTING":
			return "sprout";
		default:
			return "text-box-outline";
	}
}

export function CropDetailScreen({ navigation, route }: any) {
	const { cropId } = route.params;
	const { data: me } = useGetMeQuery();

	const { data: crop, isLoading } = useGetCropByIdQuery(cropId);
	const { data: logs = [] } = useGetCropLogsQuery({ cropId });
	const { data: entries = [] } = useGetHarvestEntriesQuery({ cropId });

	const [deleteCropLog, { isLoading: isDeletingLog }] = useDeleteCropLogMutation();
	const [deleteHarvestEntry, { isLoading: isDeletingEntry }] =
		useDeleteHarvestEntryMutation();

	const isOwner = me?.role === "OWNER";

	const onDeleteLog = (logId: string) => {
		Alert.alert("Ștergi logul?", "Acțiunea nu poate fi anulată.", [
			{ text: "Renunță", style: "cancel" },
			{
				text: "Șterge",
				style: "destructive",
				onPress: async () => {
					try {
						await deleteCropLog({ logId, cropId }).unwrap();
					} catch (error: any) {
						const message =
							typeof error?.data?.message === "string"
								? error.data.message
								: "Ștergerea logului a eșuat.";
						Alert.alert("Eroare", message);
					}
				},
			},
		]);
	};

	const onDeleteEntry = (entryId: string) => {
		Alert.alert("Ștergi înregistrarea?", "Acțiunea nu poate fi anulată.", [
			{ text: "Renunță", style: "cancel" },
			{
				text: "Șterge",
				style: "destructive",
				onPress: async () => {
					try {
						await deleteHarvestEntry({ entryId, cropId }).unwrap();
					} catch (error: any) {
						const message =
							typeof error?.data?.message === "string"
								? error.data.message
								: "Ștergerea înregistrării a eșuat.";
						Alert.alert("Eroare", message);
					}
				},
			},
		]);
	};

	if (isLoading || !crop) {
		return (
			<Screen>
				<View style={styles.centered}>
					<Text style={styles.emptyText}>Se încarcă detaliile culturii...</Text>
				</View>
			</Screen>
		);
	}

	const totalHarvestQuantity =
		typeof crop.totalHarvestQuantity === "number"
			? crop.totalHarvestQuantity
			: entries.reduce((sum, entry) => sum + entry.quantity, 0);

	return (
		<Screen>
			<ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
				<View style={styles.headerCard}>
					<Text style={styles.title}>{crop.name}</Text>
					<Text style={styles.subtitle}>
						{crop.variety?.trim() || "Soi nespecificat"}
						{crop.subdivision?.name ? ` · ${crop.subdivision.name}` : ""}
					</Text>

					<View style={styles.badgeRow}>
						<View style={styles.badgeStatus}>
							<Text style={styles.badgeStatusText}>{CROP_STATUS_LABEL[crop.status]}</Text>
						</View>
						<View style={styles.badgeOutline}>
							<Text style={styles.badgeOutlineText}>Sezon {crop.seasonYear}</Text>
						</View>
					</View>

					<View style={styles.totalRow}>
						<Text style={styles.totalValue}>{formatQuantity(totalHarvestQuantity)}</Text>
						<Text style={styles.totalUnit}>{crop.unit}</Text>
					</View>

					<View style={styles.totalMetaRow}>
						<Text style={styles.totalMetaLabel}>total recoltat</Text>
					</View>
				</View>

				<View style={styles.card}>
					<DetailRow
						label="Suprafață cultivată"
						value={`${formatQuantity(crop.area)} ${crop.areaUnit}`}
					/>
					<View style={styles.divider} />
					<DetailRow label="Subdiviziune" value={crop.subdivision?.name ?? "Nespecificat"} />
					<View style={styles.divider} />
					<DetailRow label="Unitate recoltă" value={crop.unit} />
					<View style={styles.divider} />
					<DetailRow label="Plantată" value={formatDate(crop.plantedAt)} />
					<View style={styles.divider} />
					<DetailRow
						label="Planificare început recoltare"
						value={formatDate(crop.expectedHarvestStart)}
					/>
					<View style={styles.divider} />
					<DetailRow
						label="Planificare sfârșit recoltare"
						value={formatDate(crop.expectedHarvestEnd)}
					/>
					<View style={styles.divider} />
					<DetailRow
						label="Data efectivă de final recoltare"
						value={
							crop.actualHarvestEnd
								? formatDate(crop.actualHarvestEnd)
								: "..."
						}
					/>
					{crop.notes ? (
						<>
							<View style={styles.divider} />
							<DetailRow label="Note" value={crop.notes} />
						</>
					) : null}
				</View>

				<View style={styles.buttonRow}>
					<Pressable
						style={({ pressed }) => [
							styles.actionBtn,
							pressed && styles.actionBtnPressed,
						]}
						onPress={() => navigation.navigate("EditCrop", { cropId })}
					>
						<MaterialCommunityIcons
							name="pencil-outline"
							size={18}
							color={colors.sageDark}
						/>
						<Text style={styles.actionBtnText}>Editează cultura</Text>
					</Pressable>
				</View>

				<View style={styles.sectionHeader}>
					<Text style={styles.sectionTitle}>Jurnal cultură</Text>
					<Pressable
						style={({ pressed }) => [
							styles.sectionActionBtn,
							pressed && styles.sectionActionBtnPressed,
						]}
						onPress={() => navigation.navigate("CreateCropLog", { cropId })}
					>
						<MaterialCommunityIcons name="plus" size={15} color={colors.sageDark} />
						<Text style={styles.sectionActionText}>Adaugă</Text>
					</Pressable>
				</View>

				<View style={styles.card}>
					{logs.map((log, index) => (
						<React.Fragment key={log.id}>
							<View style={styles.listRow}>
								<View style={styles.rowIconWrap}>
									<MaterialCommunityIcons
										name={getLogIcon(log.type)}
										size={17}
										color={colors.sageDark}
									/>
								</View>

								<View style={{ flex: 1 }}>
									<Text style={styles.itemTitle}>{log.title}</Text>
									<Text style={styles.itemMeta}>
										{CROP_LOG_TYPE_LABEL[log.type]} · {formatDate(log.eventDate)}
									</Text>
									{!!log.description && (
										<Text style={styles.itemDescription} numberOfLines={2}>
											{log.description}
										</Text>
									)}
								</View>

								{isOwner ? (
									<View style={styles.actionsRow}>
										<Pressable
											style={styles.iconBtn}
											onPress={() =>
												navigation.navigate("EditCropLog", {
													cropId,
													logId: log.id,
												})
											}
										>
											<MaterialCommunityIcons
												name="pencil-outline"
												size={17}
												color={colors.sageDark}
											/>
										</Pressable>
										<Pressable
											style={styles.iconBtn}
											disabled={isDeletingLog}
											onPress={() => onDeleteLog(log.id)}
										>
											<MaterialCommunityIcons
												name="delete-outline"
												size={17}
												color={colors.danger}
											/>
										</Pressable>
									</View>
								) : null}
							</View>
							{index < logs.length - 1 && <View style={styles.divider} />}
						</React.Fragment>
					))}

					{logs.length === 0 && (
						<View style={styles.emptyWrap}>
							<Text style={styles.emptyText}>Nu există loguri pentru această cultură.</Text>
						</View>
					)}
				</View>

				<View style={styles.sectionHeader}>
					<Text style={styles.sectionTitle}>Înregistrări recoltă</Text>
					<Pressable
						style={({ pressed }) => [
							styles.sectionActionBtn,
							pressed && styles.sectionActionBtnPressed,
						]}
						onPress={() => navigation.navigate("CreateHarvestEntry", { cropId })}
					>
						<MaterialCommunityIcons name="plus" size={15} color={colors.sageDark} />
						<Text style={styles.sectionActionText}>Adaugă</Text>
					</Pressable>
				</View>

				<View style={styles.card}>
					{entries.map((entry, index) => (
						<React.Fragment key={entry.id}>
							<View style={styles.listRow}>
								<View style={styles.rowIconWrap}>
									<MaterialCommunityIcons
										name="basket-fill"
										size={16}
										color={colors.sageDark}
									/>
								</View>

								<View style={{ flex: 1 }}>
									<Text style={styles.itemTitle}>
										{formatQuantity(entry.quantity)} {crop.unit}
									</Text>
									<Text style={styles.itemMeta}>
										{formatDate(entry.harvestDate)}
										{entry.qualityGrade ? ` · Calitate ${entry.qualityGrade}` : ""}
									</Text>
									{!!entry.notes && (
										<Text style={styles.itemDescription} numberOfLines={2}>
											{entry.notes}
										</Text>
									)}
								</View>

								{isOwner ? (
									<View style={styles.actionsRow}>
										<Pressable
											style={styles.iconBtn}
											onPress={() =>
												navigation.navigate("EditHarvestEntry", {
													cropId,
													entryId: entry.id,
												})
											}
										>
											<MaterialCommunityIcons
												name="pencil-outline"
												size={17}
												color={colors.sageDark}
											/>
										</Pressable>
										<Pressable
											style={styles.iconBtn}
											disabled={isDeletingEntry}
											onPress={() => onDeleteEntry(entry.id)}
										>
											<MaterialCommunityIcons
												name="delete-outline"
												size={17}
												color={colors.danger}
											/>
										</Pressable>
									</View>
								) : null}
							</View>
							{index < entries.length - 1 && <View style={styles.divider} />}
						</React.Fragment>
					))}

					{entries.length === 0 && (
						<View style={styles.emptyWrap}>
							<Text style={styles.emptyText}>
								Nu există înregistrări de recoltă pentru această cultură.
							</Text>
						</View>
					)}
				</View>
			</ScrollView>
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
	},

	scroll: {
		paddingHorizontal: 20,
		paddingTop: 20,
		paddingBottom: 40,
		gap: 12,
	},

	headerCard: {
		backgroundColor: colors.warmWhite,
		borderRadius: 16,
		borderWidth: 1,
		borderColor: colors.border,
		padding: 16,
		gap: 8,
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
		marginTop: -2,
	},

	buttonRow: {
		flexDirection: "row",
		gap: 10,
	},
	actionBtn: {
		flex: 1,
		borderRadius: 16,
		borderWidth: 1,
		borderColor: colors.border,
		backgroundColor: colors.warmWhite,
		paddingVertical: 15,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 8,
	},
	actionBtnPressed: {
		backgroundColor: colors.border,
	},
	actionBtnText: {
		fontFamily: "DMSans_500Medium",
		fontSize: 15,
		color: colors.sageDark,
	},

	badgeRow: {
		flexDirection: "row",
		gap: 8,
		flexWrap: "wrap",
	},
	badgeStatus: {
		borderRadius: 999,
		backgroundColor: colors.sage,
		paddingHorizontal: 10,
		paddingVertical: 4,
	},
	badgeStatusText: {
		fontFamily: "DMSans_500Medium",
		fontSize: 12,
		color: colors.warmWhite,
	},
	badgeOutline: {
		borderRadius: 999,
		borderWidth: 1,
		borderColor: colors.border,
		paddingHorizontal: 10,
		paddingVertical: 4,
		backgroundColor: colors.warmWhite,
	},
	badgeOutlineText: {
		fontFamily: "DMSans_500Medium",
		fontSize: 12,
		color: colors.inkSoft,
	},
	totalRow: {
		flexDirection: "row",
		alignItems: "flex-end",
		gap: 4,
	},
	totalValue: {
		fontFamily: "Fraunces_300Light",
		fontSize: 30,
		color: colors.ink,
		lineHeight: 32,
	},
	totalUnit: {
		fontFamily: "DMSans_600SemiBold",
		fontSize: 14,
		color: colors.inkSoft,
		marginBottom: 5,
	},
	totalMetaRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
	},
	totalMetaLabel: {
		fontFamily: "DMSans_500Medium",
		fontSize: 13,
		color: colors.sage,
	},

	card: {
		backgroundColor: colors.warmWhite,
		borderRadius: 16,
		borderWidth: 1,
		borderColor: colors.border,
		overflow: "hidden",
	},
	divider: {
		height: 1,
		backgroundColor: colors.border,
	},
	detailRow: {
		paddingHorizontal: 14,
		paddingVertical: 12,
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		gap: 10,
	},
	detailLabel: {
		fontFamily: "DMSans_500Medium",
		fontSize: 13,
		color: colors.inkPale,
	},
	detailValue: {
		fontFamily: "DMSans_500Medium",
		fontSize: 13,
		color: colors.ink,
		textAlign: "right",
		maxWidth: "65%",
	},

	sectionHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginTop: 6,
	},
	sectionTitle: {
		fontFamily: "DMSans_600SemiBold",
		fontSize: 16,
		color: colors.ink,
	},
	sectionActionBtn: {
		height: 34,
		borderRadius: 999,
		borderWidth: 1,
		borderColor: colors.border,
		backgroundColor: colors.warmWhite,
		paddingHorizontal: 12,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 4,
	},
	sectionActionBtnPressed: {
		backgroundColor: colors.border,
	},
	sectionActionText: {
		fontFamily: "DMSans_500Medium",
		fontSize: 13,
		color: colors.sageDark,
	},

	listRow: {
		flexDirection: "row",
		alignItems: "flex-start",
		gap: 10,
		paddingHorizontal: 12,
		paddingVertical: 12,
	},
	rowIconWrap: {
		width: 30,
		height: 30,
		borderRadius: 9,
		backgroundColor: colors.border,
		alignItems: "center",
		justifyContent: "center",
		marginTop: 1,
	},

	actionsRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		marginLeft: 2,
	},
	iconBtn: {
		width: 30,
		height: 30,
		borderRadius: 9,
		borderWidth: 1,
		borderColor: colors.border,
		backgroundColor: colors.cream,
		alignItems: "center",
		justifyContent: "center",
	},

	itemTitle: {
		fontFamily: "DMSans_600SemiBold",
		fontSize: 14,
		color: colors.ink,
	},
	itemMeta: {
		fontFamily: "DMSans_400Regular",
		fontSize: 12,
		color: colors.inkSoft,
		marginTop: 2,
	},
	itemDescription: {
		marginTop: 6,
		fontFamily: "DMSans_400Regular",
		fontSize: 13,
		color: colors.inkSoft,
	},
	emptyWrap: {
		padding: 14,
	},
});
