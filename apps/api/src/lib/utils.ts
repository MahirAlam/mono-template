/**
 * Utility functions for backend services
 */

// ============================================
// Password Generation
// ============================================

/**
 * Generate a random temporary password
 * Uses a character set that excludes easily confused characters (0, O, I, l)
 */
export const generateTempPassword = (): string => {
	const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%";
	let password = "";
	for (let i = 0; i < 16; i++) {
		password += chars.charAt(Math.floor(Math.random() * chars.length));
	}
	return password;
};

/**
 * Generate a random password (alias for generateTempPassword)
 */
export const generateRandomPassword = (): string => {
	return generateTempPassword();
};

// ============================================
// Media/File Utilities
// ============================================

/**
 * Media item type for product medias
 */
export type MediaItem = { id: string; public_url: string };
export type MediaInput = string | MediaItem | Array<string | MediaItem>;

/**
 * Normalize media data from various formats to consistent structure
 */
export const normalizeMedias = (medias: unknown): MediaItem[] => {
	if (!medias) return [];

	// Already normalized array
	if (Array.isArray(medias)) {
		return medias.map((item) => {
			if (typeof item === "object" && item !== null && "id" in item) {
				return {
					id: String(item.id),
					public_url: String((item as MediaItem).public_url || ""),
				};
			}
			if (typeof item === "string") {
				return { id: item, public_url: item };
			}
			return { id: String(item), public_url: "" };
		});
	}

	// JSON string
	if (typeof medias === "string") {
		try {
			const parsed = JSON.parse(medias);
			if (Array.isArray(parsed)) {
				return normalizeMedias(parsed);
			}
		} catch {
			return [];
		}
	}

	return [];
};

/**
 * Prepare media data for database storage
 */
export const prepareMediasForStorage = (medias?: MediaInput[]): MediaItem[] => {
	if (!medias || medias.length === 0) return [];

	return medias.map((item) => {
		if (typeof item === "string") {
			return { id: item, public_url: "" };
		}
		if (typeof item === "object" && item !== null && "id" in item) {
			return {
				id: String(item.id),
				public_url: String((item as MediaItem).public_url || ""),
			};
		}
		return { id: String(item), public_url: "" };
	});
};
