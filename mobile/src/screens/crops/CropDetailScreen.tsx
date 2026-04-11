import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { BackLink } from "../../components/ui/BackLink";
import { LoadMoreButton } from "../../components/ui/LoadMoreButton";
import { SectionActionButton } from "../../components/ui/SectionActionButton";
import { colors } from "../../theme/colors";
import {
	useGetCropByIdQuery,
	useGetCropLogsQuery,
	useGetHarvestEntriesQuery,
} from "../../features/crops/cropApi";
import {
	CROP_LOG_FILTER_OPTIONS,
	CROP_LOG_TYPE_ICONS,
	CROP_LOG_TYPE_LABEL,
	CROP_STATUS_LABEL,
	formatDate,
} from "../../features/crops/cropDisplay";
import type { CropLogType } from "../../features/crops/cropTypes";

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

export function CropDetailScreen({ navigation, route }: any) {
	const { cropId } = route.params;
	const [filterType, setFilterType] = useState<CropLogType | undefined>();
	const [visibleLogCount, setVisibleLogCount] = useState(5);
	const [visibleEntryCount, setVisibleEntryCount] = useState(5);

	const { data: crop, isLoading } = useGetCropByIdQuery(cropId);
	const { data: logs = [] } = useGetCropLogsQuery(
		{ cropId, params: filterType ? { type: filterType } : undefined },
		{ refetchOnMountOrArgChange: true },
	);
	const { data: entries = [] } = useGetHarvestEntriesQuery(
		{ cropId },
		{ refetchOnMountOrArgChange: true },
	);

	const visibleLogs = useMemo(() => logs.slice(0, visibleLogCount), [logs, visibleLogCount]);
	const visibleEntries = useMemo(
		() => entries.slice(0, visibleEntryCount),
		[entries, visibleEntryCount],
	);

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
					<Text style={styles.sectionTitle}>ISTORIC</Text>
					<SectionActionButton onPress={() => navigation.navigate("CreateCropLog", { cropId })} />
				</View>

				<ScrollView
					horizontal
					showsHorizontalScrollIndicator={false}
					contentContainerStyle={styles.filterScroll}
				>
					{CROP_LOG_FILTER_OPTIONS.map((item) => {
						const isActive =
							item.value === filterType || (!item.value && !filterType);

						return (
							<Pressable
								key={item.label}
								style={[
									styles.filterBtn,
									isActive && styles.filterBtnActive,
								]}
								onPress={() => {
									setFilterType(item.value);
									setVisibleLogCount(5);
								}}
							>
								<Text
									style={[
										styles.filterText,
										isActive && styles.filterTextActive,
									]}
								>
									{item.label}
								</Text>
							</Pressable>
						);
					})}
				</ScrollView>

				<View style={styles.logsPanel}>
					{visibleLogs.map((log, index) => (
						<React.Fragment key={log.id}>
							<Pressable
								style={({ pressed }) => [styles.logRow, pressed && styles.logRowPressed]}
								onPress={() =>
									navigation.navigate("CropLogDetails", {
										cropId,
										logId: log.id,
									})
								}
							>
								<View style={styles.logIconWrap}>
									<MaterialCommunityIcons
										name={CROP_LOG_TYPE_ICONS[log.type] as any}
										size={17}
										color={colors.sageDark}
									/>
								</View>

								<View style={styles.logContent}>
									<Text style={styles.logTitle}>{log.title}</Text>
									<Text style={styles.logSubtitle}>
										{CROP_LOG_TYPE_LABEL[log.type]} · {formatDate(log.eventDate)}
									</Text>
									{!!log.description && (
										<Text style={styles.logDescription} numberOfLines={2}>
											{log.description}
										</Text>
									)}
								</View>
							</Pressable>
							{index < visibleLogs.length - 1 && <View style={styles.logDivider} />}
						</React.Fragment>
					))}

					{logs.length === 0 && (
						<View style={styles.emptyWrap}>
							<Text style={styles.emptyText}>
								Nu există înregistrări pentru filtrul selectat.
							</Text>
						</View>
					)}

					{logs.length > visibleLogCount ? (
						<View style={styles.loadMoreWrap}>
							<LoadMoreButton
								style={styles.loadMoreBtn}
								onPress={() => setVisibleLogCount((count) => count + 5)}
							/>
						</View>
					) : null}
				</View>

				<View style={styles.sectionHeader}>
					<Text style={styles.sectionTitle}>RECOLTE</Text>
					<SectionActionButton onPress={() => navigation.navigate("CreateHarvestEntry", { cropId })} />
				</View>

				<View style={styles.logsPanel}>
					{visibleEntries.map((entry, index) => (
						<React.Fragment key={entry.id}>
							<Pressable
								style={({ pressed }) => [styles.logRow, pressed && styles.logRowPressed]}
								onPress={() =>
									navigation.navigate("HarvestEntryDetails", {
										cropId,
										entryId: entry.id,
									})
								}
							>
								<View style={styles.logIconWrap}>
									<MaterialCommunityIcons
										name="basket-fill"
										size={16}
										color={colors.sageDark}
									/>
								</View>

								<View style={styles.logContent}>
									<Text style={styles.logTitle}>
										{formatQuantity(entry.quantity)} {crop.unit}
									</Text>
									<Text style={styles.logSubtitle}>
										{formatDate(entry.harvestDate)}
										{entry.qualityGrade ? ` · Calitate ${entry.qualityGrade}` : ""}
									</Text>
									{!!entry.notes && (
										<Text style={styles.logDescription} numberOfLines={2}>
											{entry.notes}
										</Text>
									)}
								</View>
							</Pressable>
							{index < visibleEntries.length - 1 && <View style={styles.logDivider} />}
						</React.Fragment>
					))}

					{entries.length === 0 && (
						<View style={styles.emptyWrap}>
							<Text style={styles.emptyText}>
								Nu există înregistrări de recoltă pentru această cultură.
							</Text>
						</View>
					)}

					{entries.length > visibleEntryCount ? (
						<View style={styles.loadMoreWrap}>
							<LoadMoreButton
								style={styles.loadMoreBtn}
								onPress={() => setVisibleEntryCount((count) => count + 5)}
							/>
						</View>
					) : null}
				</View>

				<BackLink onPress={() => navigation.goBack()} containerStyle={styles.bottomLine} />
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
		fontSize: 12,
		letterSpacing: 1.2,
		color: colors.inkPale,
	},
	logsPanel: {
		backgroundColor: colors.cream,
	},
	filterScroll: {
		gap: 8,
		paddingTop: 10,
		paddingBottom: 12,
	},
	filterBtn: {
		paddingHorizontal: 14,
		paddingVertical: 7,
		borderRadius: 999,
		backgroundColor: colors.warmWhite,
		borderWidth: 1,
		borderColor: colors.border,
	},
	filterBtnActive: {
		backgroundColor: colors.sageDark,
		borderColor: colors.sageDark,
	},
	filterText: {
		fontFamily: "DMSans_500Medium",
		fontSize: 13,
		color: colors.inkSoft,
	},
	filterTextActive: {
		color: colors.warmWhite,
	},
	logRow: {
		flexDirection: "row",
		alignItems: "flex-start",
		gap: 12,
		paddingVertical: 12,
	},
	logRowPressed: {
		opacity: 0.72,
	},
	logDivider: {
		height: 1,
		backgroundColor: colors.border,
		marginLeft: 42,
	},
	logIconWrap: {
		width: 30,
		height: 30,
		borderRadius: 10,
		backgroundColor: colors.warmWhite,
		borderWidth: 1,
		borderColor: colors.border,
		alignItems: "center",
		justifyContent: "center",
		marginTop: 2,
	},
	logContent: {
		flex: 1,
	},
	logTitle: {
		fontFamily: "DMSans_500Medium",
		fontSize: 16,
		color: colors.ink,
	},
	logSubtitle: {
		fontFamily: "DMSans_400Regular",
		fontSize: 12,
		color: colors.inkSoft,
		marginTop: 3,
	},
	logDescription: {
		fontFamily: "DMSans_400Regular",
		fontSize: 13,
		lineHeight: 18,
		color: colors.inkSoft,
		marginTop: 4,
	},
	emptyWrap: {
		padding: 14,
	},
	loadMoreWrap: {
		paddingHorizontal: 12,
		paddingBottom: 14,
		alignItems: "center",
	},
	loadMoreBtn: {
		paddingHorizontal: 14,
	},
	bottomLine: {
		marginTop: 8,
		alignSelf: "stretch",
	},
});
