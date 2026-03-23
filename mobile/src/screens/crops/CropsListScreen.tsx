import React, { useMemo, useState } from "react";
import {
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { colors } from "../../theme/colors";
import { useGetCropsQuery } from "../../features/crops/cropApi";
import {
	CROP_STATUS_LABEL,
	CROP_STATUS_OPTIONS,
} from "../../features/crops/cropDisplay";
import type { CropStatus, QueryCropsParams } from "../../features/crops/cropTypes";

type CropFilter = QueryCropsParams["status"] | "all";

function CropCard({
	name,
	variety,
	subdivision,
	status,
	seasonYear,
	onPress,
}: {
	name: string;
	variety?: string | null;
	subdivision?: string;
	status: CropStatus;
	seasonYear: number;
	onPress: () => void;
}) {
	return (
		<Pressable
			style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
			onPress={onPress}
		>
			<View style={styles.cardTop}>
				<View style={styles.iconWrap}>
					<MaterialCommunityIcons name="sprout" size={20} color={colors.sageDark} />
				</View>

				<View style={{ flex: 1 }}>
					<Text style={styles.cardTitle} numberOfLines={1}>
						{name}
					</Text>
					<Text style={styles.cardMeta} numberOfLines={1}>
						{variety?.trim() || "Soi nespecificat"}
						{subdivision ? ` · ${subdivision}` : ""}
					</Text>
				</View>
			</View>

			<View style={styles.badgeRow}>
				<View style={styles.badgeStatus}>
					<Text style={styles.badgeStatusText}>{CROP_STATUS_LABEL[status]}</Text>
				</View>
				<View style={styles.badgeOutline}>
					<Text style={styles.badgeOutlineText}>Sezon {seasonYear}</Text>
				</View>
			</View>
		</Pressable>
	);
}

export function CropsListScreen({ navigation }: any) {
	const [query, setQuery] = useState("");
	const [filter, setFilter] = useState<CropFilter>("all");
	const queryParams = useMemo(
		() =>
			filter === "all"
				? { isActive: true }
				: { isActive: true, status: filter },
		[filter],
	);

	const { data: crops = [], isLoading } = useGetCropsQuery(queryParams);

	const filtered = useMemo(() => {
		let list = crops;

		const q = query.trim().toLowerCase();
		if (q) {
			list = list.filter((item) => {
				const status = CROP_STATUS_LABEL[item.status].toLowerCase();
				return (
					item.name.toLowerCase().includes(q) ||
					item.variety?.toLowerCase().includes(q) ||
					item.subdivision?.name?.toLowerCase().includes(q) ||
					status.includes(q)
				);
			});
		}

		return [...list].sort((a, b) => {
			const dateA = new Date(a.updatedAt).getTime();
			const dateB = new Date(b.updatedAt).getTime();
			return dateB - dateA;
		});
	}, [crops, query]);

	const activeCount = useMemo(
		() => crops.filter((item) => item.status === "ACTIVE").length,
		[crops],
	);

	if (isLoading) {
		return (
			<Screen>
				<View style={styles.centered}>
					<Text style={styles.emptyText}>Se încarcă culturile...</Text>
				</View>
			</Screen>
		);
	}

	const filterOptions = [
		{ value: "all" as const, label: "Toate" },
		...CROP_STATUS_OPTIONS,
	];

	return (
		<Screen>
			<View style={styles.header}>
				<View>
					<Text style={styles.title}>Culturi</Text>
					<Text style={styles.subtitle}>
						{crops.length} loturi · {activeCount} active
					</Text>
				</View>

				<View style={styles.searchWrap}>
					<MaterialCommunityIcons name="magnify" size={18} color={colors.inkPale} />
					<TextInput
						style={styles.searchInput}
						placeholder="Caută culturi..."
						placeholderTextColor={colors.inkPale}
						value={query}
						onChangeText={setQuery}
					/>
				</View>
			</View>

			<ScrollView
				horizontal
				showsHorizontalScrollIndicator={false}
				style={styles.filterBar}
				contentContainerStyle={styles.filterScroll}
			>
				{filterOptions.map((option) => {
					const isActive = filter === option.value;
					return (
						<Pressable
							key={option.value}
							style={[styles.filterBtn, isActive && styles.filterBtnActive]}
							onPress={() => setFilter(option.value)}
						>
							<Text style={[styles.filterText, isActive && styles.filterTextActive]}>
								{option.label}
							</Text>
						</Pressable>
					);
				})}
			</ScrollView>

			<ScrollView
				contentContainerStyle={styles.scroll}
				showsVerticalScrollIndicator={false}
			>
				{filtered.map((item) => (
					<CropCard
						key={item.id}
						name={item.name}
						variety={item.variety}
						subdivision={item.subdivision?.name}
						status={item.status}
						seasonYear={item.seasonYear}
						onPress={() =>
							navigation.navigate("CropDetails", { cropId: item.id })
						}
					/>
				))}

				{filtered.length === 0 && (
					<View style={styles.emptyCard}>
						<Text style={styles.emptyText}>Nicio cultură găsită.</Text>
					</View>
				)}
			</ScrollView>

			<Pressable
				style={styles.fab}
				onPress={() => navigation.navigate("CreateCrop")}
			>
				<MaterialCommunityIcons name="plus" size={24} color={colors.warmWhite} />
			</Pressable>
		</Screen>
	);
}

const styles = StyleSheet.create({
	centered: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
	},

	header: {
		paddingHorizontal: 20,
		paddingTop: 20,
		paddingBottom: 12,
		gap: 12,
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
	},

	searchWrap: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
		borderWidth: 1,
		borderColor: colors.border,
		borderRadius: 12,
		backgroundColor: colors.warmWhite,
		paddingHorizontal: 12,
		height: 44,
	},
	searchInput: {
		flex: 1,
		fontFamily: "DMSans_400Regular",
		color: colors.ink,
	},

	filterBar: {
		maxHeight: 44,
	},
	filterScroll: {
		gap: 8,
		paddingHorizontal: 20,
		paddingBottom: 4,
	},
	filterBtn: {
		height: 34,
		paddingHorizontal: 14,
		borderRadius: 999,
		borderWidth: 1,
		borderColor: colors.border,
		backgroundColor: colors.warmWhite,
		alignItems: "center",
		justifyContent: "center",
	},
	filterBtnActive: {
		backgroundColor: colors.sage,
		borderColor: colors.sage,
	},
	filterText: {
		fontFamily: "DMSans_500Medium",
		fontSize: 13,
		color: colors.inkSoft,
	},
	filterTextActive: {
		color: colors.warmWhite,
	},

	scroll: {
		gap: 10,
		paddingHorizontal: 20,
		paddingTop: 10,
		paddingBottom: 110,
	},
	card: {
		backgroundColor: colors.warmWhite,
		borderWidth: 1,
		borderColor: colors.border,
		borderRadius: 16,
		padding: 14,
		gap: 10,
	},
	cardPressed: {
		backgroundColor: colors.border,
	},
	cardTop: {
		flexDirection: "row",
		gap: 10,
		alignItems: "center",
	},
	iconWrap: {
		width: 40,
		height: 40,
		borderRadius: 12,
		backgroundColor: colors.border,
		alignItems: "center",
		justifyContent: "center",
	},
	cardTitle: {
		fontFamily: "DMSans_600SemiBold",
		fontSize: 15,
		color: colors.ink,
		lineHeight: 20,
	},
	cardMeta: {
		fontFamily: "DMSans_400Regular",
		fontSize: 12,
		color: colors.inkSoft,
		marginTop: 1,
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

	emptyCard: {
		borderRadius: 14,
		borderWidth: 1,
		borderColor: colors.border,
		backgroundColor: colors.warmWhite,
		padding: 16,
		alignItems: "center",
	},
	emptyText: {
		fontFamily: "DMSans_400Regular",
		fontSize: 14,
		color: colors.inkSoft,
	},

	fab: {
		position: "absolute",
		right: 20,
		bottom: 22,
		width: 56,
		height: 56,
		borderRadius: 28,
		backgroundColor: colors.sage,
		alignItems: "center",
		justifyContent: "center",
		shadowColor: "#1f2e22",
		shadowOpacity: 0.2,
		shadowOffset: { width: 0, height: 8 },
		shadowRadius: 12,
		elevation: 6,
	},
});
