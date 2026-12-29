import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  integer,
  serial,
  text,
  index,
  boolean,
  bigint,
  uniqueIndex,
  jsonb,
  numeric,
  date,
  primaryKey,
  check,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import type { GameStoreLinks } from "@/core/lib/gamePlatforms";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  number: serial("number").unique(),
  wallet: varchar("wallet", { length: 44 }).notNull().unique(),
  isBanned: boolean("is_banned").default(false).notNull(),
  bannedAt: timestamp("banned_at"),
  banReason: text("ban_reason"),
  isOnline: boolean("is_online").default(false).notNull(),
  lastSeenAt: timestamp("last_seen_at"),
  mutedUntil: timestamp("muted_until"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_users_wallet").on(table.wallet),
]);

export const games = pgTable("games", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 255 }).notNull().unique(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  coverImage: varchar("cover_image", { length: 512 }),
  backgroundImage: varchar("background_image", { length: 512 }),
  publisher: varchar("publisher", { length: 255 }),
  developer: varchar("developer", { length: 255 }),

  price: bigint("price", { mode: "number" }).default(0).notNull(),

  priceCurrency: varchar("price_currency", { length: 8 }).default("tnj").notNull(),
  priceUsdCents: integer("price_usd_cents").default(0).notNull(),
  releaseDate: timestamp("release_date"),
  platform: varchar("platform", { length: 50 }),
  storeLinks: jsonb("store_links").$type<GameStoreLinks>().default({}).notNull(),
  status: varchar("status", { length: 20 }).default("development").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_games_slug").on(table.slug),
  index("idx_games_price").on(table.price),
  index("idx_games_active").on(table.isActive),
  index("idx_games_status").on(table.status),
]);

export const gameLicenses = pgTable("game_licenses", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  wallet: varchar("wallet", { length: 44 }).notNull(),
  txSignature: varchar("tx_signature", { length: 88 }).unique(),
  price: bigint("price", { mode: "number" }).notNull(),
  purchasedAt: timestamp("purchased_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").default(true).notNull(),
  grantedViaPromoFactionId: uuid("granted_via_promo_faction_id").references(() => factions.id, { onDelete: "set null" }),
  promoCodeUsed: varchar("promo_code_used", { length: 20 }),
}, (table) => [
  index("idx_licenses_user_game").on(table.userId, table.gameId),
  uniqueIndex("idx_licenses_user_game_active").on(table.userId, table.gameId).where(sql`is_active = true`),
  index("idx_licenses_wallet").on(table.wallet),
  index("idx_licenses_tx").on(table.txSignature),
  index("idx_licenses_active").on(table.isActive),
  index("idx_licenses_promo_faction").on(table.grantedViaPromoFactionId),
]);

export const marketplaceLots = pgTable("marketplace_lots", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").references(() => games.id),
  name: text("name").notNull(),
  price: bigint("price", { mode: "number" }).notNull(),
  type: varchar("type", { length: 20 }).notNull().default("standard"),
  imageUrl: varchar("image_url", { length: 512 }),
  status: varchar("status", { length: 20 }).notNull().default("available"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_lots_game").on(table.gameId),
  index("idx_lots_status").on(table.status),
  index("idx_lots_type").on(table.type),
  index("idx_lots_created").on(table.createdAt),
]);

export const marketplaceTransactions = pgTable("marketplace_transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  lotId: uuid("lot_id").notNull().references(() => marketplaceLots.id),
  buyerId: uuid("buyer_id").notNull().references(() => users.id),
  sellerId: uuid("seller_id"),
  price: integer("price").notNull(),
  txSignature: varchar("tx_signature", { length: 88 }).notNull().unique(),
  status: varchar("status", { length: 20 }).notNull().default("completed"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_transactions_lot").on(table.lotId),
  index("idx_transactions_buyer").on(table.buyerId),
  index("idx_transactions_created").on(table.createdAt),
]);

export const marketplacePurchases = pgTable("marketplace_purchases", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  wallet: varchar("wallet", { length: 44 }).notNull(),
  lotId: uuid("lot_id").notNull().references(() => marketplaceLots.id),
  txSignature: varchar("tx_signature", { length: 88 }).notNull().unique(),
  amount: bigint("amount", { mode: "number" }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("confirmed"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_marketplace_user").on(table.userId),
  index("idx_marketplace_wallet").on(table.wallet),
  index("idx_marketplace_tx").on(table.txSignature),
  index("idx_marketplace_lot").on(table.lotId),
  index("idx_marketplace_created").on(table.createdAt),
]);

export const gameScreenshots = pgTable("game_screenshots", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id, { onDelete: "cascade" }),
  url: varchar("url", { length: 512 }).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_screenshots_game").on(table.gameId),
  index("idx_screenshots_order").on(table.gameId, table.sortOrder),
]);

export const gameVideos = pgTable("game_videos", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id, { onDelete: "cascade" }),
  url: varchar("url", { length: 512 }).notNull(),
  title: varchar("title", { length: 255 }),
  type: varchar("type", { length: 20 }).default("trailer").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_game_videos_game").on(table.gameId),
  index("idx_game_videos_type").on(table.type),
]);

export const gameDescriptions = pgTable("game_descriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id, { onDelete: "cascade" }),
  language: varchar("language", { length: 5 }).notNull(),
  shortDescription: text("short_description"),
  fullDescription: text("full_description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_game_desc_game_lang").on(table.gameId, table.language),
]);

export const gameFeatures = pgTable("game_features", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id, { onDelete: "cascade" }),
  text: text("text").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
}, (table) => [
  index("idx_features_game").on(table.gameId),
]);

export const gameSystemRequirements = pgTable("game_system_requirements", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 20 }).notNull(),
  os: text("os"),
  processor: text("processor"),
  memory: varchar("memory", { length: 50 }),
  graphics: text("graphics"),
  storage: varchar("storage", { length: 50 }),
  additionalNotes: text("additional_notes"),
}, (table) => [
  index("idx_game_sysreq_game").on(table.gameId),
  index("idx_game_sysreq_type").on(table.gameId, table.type),
]);

export const gameReviews = pgTable("game_reviews", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id),
  rating: integer("rating").notNull(),
  title: varchar("title", { length: 200 }),
  content: text("content").notNull(),
  isPositive: boolean("is_positive").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_game_reviews_game").on(table.gameId),
  index("idx_game_reviews_user").on(table.userId),
  index("idx_game_reviews_rating").on(table.rating),
  uniqueIndex("idx_game_reviews_user_game").on(table.userId, table.gameId),
]);

export const gameTags = pgTable("game_tags", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id, { onDelete: "cascade" }),
  tag: varchar("tag", { length: 50 }).notNull(),
}, (table) => [
  index("idx_game_tags_game").on(table.gameId),
  index("idx_game_tags_tag").on(table.tag),
  uniqueIndex("idx_game_tags_unique").on(table.gameId, table.tag),
]);

export const gameStats = pgTable("game_stats", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id, { onDelete: "cascade" }).unique(),
  reviewsCount: integer("reviews_count").default(0).notNull(),
  positivePercent: integer("positive_percent").default(0).notNull(),
  playersCount: varchar("players_count", { length: 20 }),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_stats_game").on(table.gameId),
]);

export const forumPosts = pgTable("forum_posts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  title: varchar("title", { length: 200 }).notNull(),
  content: text("content").notNull(),
  category: varchar("category", { length: 20 }).notNull().default("general"),
  commentsCount: integer("comments_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_forum_posts_user").on(table.userId),
  index("idx_forum_posts_category").on(table.category),
  index("idx_forum_posts_created").on(table.createdAt),
]);

export const forumComments = pgTable("forum_comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  postId: uuid("post_id").notNull().references(() => forumPosts.id),
  userId: uuid("user_id").notNull().references(() => users.id),
  parentId: uuid("parent_id"),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_forum_comments_post").on(table.postId),
  index("idx_forum_comments_user").on(table.userId),
  index("idx_forum_comments_parent").on(table.parentId),
  index("idx_forum_comments_created").on(table.createdAt),
  index("idx_comments_post_created").on(table.postId, table.createdAt),
]);

export const gameProgress = pgTable("game_progress", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  locationId: varchar("location_id", { length: 50 }).default("main-world").notNull(),
  positionX: varchar("position_x", { length: 20 }).default("0").notNull(),
  positionY: varchar("position_y", { length: 20 }).default("0").notNull(),
  positionZ: varchar("position_z", { length: 20 }).default("0").notNull(),
  rotation: varchar("rotation", { length: 20 }).default("0").notNull(),
  health: integer("health").default(100).notNull(),
  data: text("data").default("{}"),
  lastSavedAt: timestamp("last_saved_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_game_progress_user_game").on(table.userId, table.gameId),
  index("idx_game_progress_user").on(table.userId),
  index("idx_game_progress_game").on(table.gameId),
]);

export const gameNicknames = pgTable("game_nicknames", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  nickname: varchar("nickname", { length: 30 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_game_nicknames_user_game").on(table.userId, table.gameId),
  uniqueIndex("idx_game_nicknames_unique_ci").on(table.gameId, sql`lower(${table.nickname})`),
  index("idx_game_nicknames_nickname").on(table.nickname),
]);

export const gameBuildings = pgTable("game_buildings", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  locationId: varchar("location_id", { length: 50 }).notNull(),
  gridX: integer("grid_x").notNull(),
  gridZ: integer("grid_z").notNull(),
  type: varchar("type", { length: 50 }).notNull(),
  rotation: integer("rotation").default(0).notNull(),
  data: text("data").default("{}"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_game_buildings_user").on(table.userId),
  index("idx_game_buildings_game").on(table.gameId),
  index("idx_game_buildings_location").on(table.locationId),
  uniqueIndex("idx_game_buildings_location_grid").on(table.userId, table.locationId, table.gridX, table.gridZ),
]);

export const gameInventories = pgTable("game_inventories", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  slot: integer("slot").notNull(),
  itemId: varchar("item_id", { length: 50 }).notNull(),
  quantity: integer("quantity").default(1).notNull(),
  data: text("data").default("{}"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_game_inventories_user_game_slot").on(table.userId, table.gameId, table.slot),
  index("idx_game_inventories_user_game").on(table.userId, table.gameId),
]);

export const gameSigns = pgTable("game_signs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  locationId: varchar("location_id", { length: 50 }).default("main-world").notNull(),
  positionX: varchar("position_x", { length: 20 }).notNull(),
  positionY: varchar("position_y", { length: 20 }).notNull(),
  positionZ: varchar("position_z", { length: 20 }).notNull(),
  rotation: varchar("rotation", { length: 20 }).default("0").notNull(),
  contentType: varchar("content_type", { length: 10 }),
  textContent: varchar("text_content", { length: 200 }),
  drawingUrl: varchar("drawing_url", { length: 512 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  contentSetAt: timestamp("content_set_at"),
}, (table) => [
  index("idx_game_signs_game_location").on(table.gameId, table.locationId),
  index("idx_game_signs_user").on(table.userId),
]);

export const gameStatistics = pgTable("game_statistics", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  playtimeSeconds: integer("playtime_seconds").default(0).notNull(),
  kills: integer("kills").default(0).notNull(),
  deaths: integer("deaths").default(0).notNull(),
  shotsFired: integer("shots_fired").default(0).notNull(),
  buildingsPlaced: integer("buildings_placed").default(0).notNull(),
  lastPlayedAt: timestamp("last_played_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_game_statistics_user_game").on(table.userId, table.gameId),
]);

export const gameCharacterProgression = pgTable("game_character_progression", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  totalXp: integer("total_xp").default(0).notNull(),
  level: integer("level").default(1).notNull(),
  branch: varchar("branch", { length: 20 }),
  skills: text("skills").default("{}").notNull(),
  loadout: text("loadout").default("{}").notNull(),
  fireMode: varchar("fire_mode", { length: 20 }).default("single").notNull(),
  respecCount: integer("respec_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_character_progression_user_game").on(table.userId, table.gameId),
  index("idx_character_progression_game_level").on(table.gameId, table.level),
]);

export const factions = pgTable("factions", {
  id: uuid("id").primaryKey().defaultRandom(),
  number: serial("number").unique(),
  gameId: uuid("game_id").notNull().references(() => games.id),
  name: varchar("name", { length: 50 }).notNull(),
  symbol: varchar("symbol", { length: 20 }),
  image: varchar("image", { length: 512 }),
  description: text("description").default(""),
  tokenCa: varchar("token_ca", { length: 64 }),
  founderUserId: uuid("founder_user_id").notNull().references(() => users.id),
  founderWallet: varchar("founder_wallet", { length: 44 }).notNull(),
  tokenCreatorWallet: varchar("token_creator_wallet", { length: 44 }),
  verifiedCreatorUserId: uuid("verified_creator_user_id").references(() => users.id),
  verifiedCreatorWallet: varchar("verified_creator_wallet", { length: 44 }),
  activeTaskKey: varchar("active_task_key", { length: 40 }),
  activeTaskTarget: integer("active_task_target"),
  activeTaskProgress: integer("active_task_progress").default(0).notNull(),
  activeTaskRewardAsh: integer("active_task_reward_ash"),
  activeTaskAcceptedAt: timestamp("active_task_accepted_at"),
  activeTaskAcceptedByUserId: uuid("active_task_accepted_by_user_id").references(() => users.id),
  level: integer("level").default(1).notNull(),
  levelProgressAsh: integer("level_progress_ash").default(0).notNull(),
  roomAccess: varchar("room_access", { length: 12 }).default("members").notNull(),
  treasuryAsh: integer("treasury_ash").default(0).notNull(),
  treasuryCompanionFragments: integer("treasury_companion_fragments").default(0).notNull(),
  treasuryCosmeticFragments: integer("treasury_cosmetic_fragments").default(0).notNull(),
  warCooldownUntil: timestamp("war_cooldown_until"),
  marketCap: bigint("market_cap", { mode: "number" }).default(0).notNull(),
  marketCapAt: timestamp("market_cap_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  promoCode: varchar("promo_code", { length: 20 }).unique(),
  promoCodePurchaseTx: varchar("promo_code_purchase_tx", { length: 88 }).unique(),
  promoCodePurchasedAt: timestamp("promo_code_purchased_at"),
  creationTx: varchar("creation_tx", { length: 88 }).unique(),
  slug: varchar("slug", { length: 32 }),
  promoSeats: integer("promo_seats").default(100).notNull(),
  promoSeatsUsed: integer("promo_seats_used").default(0).notNull(),
  promoMinUsdCents: integer("promo_min_usd_cents").default(100).notNull(),
  pageHidden: boolean("page_hidden").default(false).notNull(),
}, (table) => [
  uniqueIndex("idx_factions_game_name").on(table.gameId, table.name),
  uniqueIndex("idx_factions_game_slug").on(table.gameId, table.slug),
  index("idx_factions_token_ca").on(table.tokenCa),
  index("idx_factions_game").on(table.gameId),
]);

export const factionMembers = pgTable("faction_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  factionId: uuid("faction_id").notNull().references(() => factions.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  wallet: varchar("wallet", { length: 44 }).notNull(),
  role: varchar("role", { length: 20 }).default("member").notNull(),
  permissions: integer("permissions").default(0).notNull(),
  roleTitle: varchar("role_title", { length: 24 }),
  isDisplayed: boolean("is_displayed").default(false).notNull(),
  contributionPoints: integer("contribution_points").default(0).notNull(),
  tasksContributed: integer("tasks_contributed").default(0).notNull(),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_faction_members_user_faction").on(table.userId, table.factionId),
  index("idx_faction_members_user_game").on(table.userId, table.gameId),
  index("idx_faction_members_faction").on(table.factionId),
  uniqueIndex("idx_faction_members_one_displayed")
    .on(table.userId, table.gameId)
    .where(sql`${table.isDisplayed} = true`),
]);

export const factionTaskLog = pgTable("faction_task_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  factionId: uuid("faction_id").notNull().references(() => factions.id, { onDelete: "cascade" }),
  taskKey: varchar("task_key", { length: 40 }).notNull(),
  rewardAsh: integer("reward_ash").notNull(),
  rewardUserId: uuid("reward_user_id").notNull().references(() => users.id),
  rewardWallet: varchar("reward_wallet", { length: 44 }).notNull(),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
}, (table) => [
  index("idx_faction_task_log_faction").on(table.factionId),
]);

export const factionGates = pgTable("faction_gates", {
  id: uuid("id").primaryKey().defaultRandom(),
  factionId: uuid("faction_id").notNull().unique().references(() => factions.id, { onDelete: "cascade" }),
  purchaseTx: varchar("purchase_tx", { length: 88 }).unique(),
  purchasedAt: timestamp("purchased_at").defaultNow().notNull(),
});

export const factionPageStats = pgTable("faction_page_stats", {
  factionId: uuid("faction_id").notNull().references(() => factions.id, { onDelete: "cascade" }),
  day: date("day").notNull(),
  views: integer("views").default(0).notNull(),
  connects: integer("connects").default(0).notNull(),
  eligible: integer("eligible").default(0).notNull(),
}, (table) => [
  primaryKey({ columns: [table.factionId, table.day] }),
  index("idx_faction_page_stats_day").on(table.factionId, table.day),
]);

export const gameCosmetics = pgTable("game_cosmetics", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  itemId: varchar("item_id", { length: 40 }).notNull(),
  pricePaidAsh: integer("price_paid_ash").default(0).notNull(),
  purchasedAt: timestamp("purchased_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_game_cosmetics_user_game_item").on(table.userId, table.gameId, table.itemId),
  index("idx_game_cosmetics_user_game").on(table.userId, table.gameId),
]);

export const gameCosmeticLoadouts = pgTable("game_cosmetic_loadouts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  skinId: varchar("skin_id", { length: 40 }),
  accessoryId: varchar("accessory_id", { length: 40 }),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_game_cosmetic_loadouts_user_game").on(table.userId, table.gameId),
]);

export const gameCompanions = pgTable("game_companions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  itemId: varchar("item_id", { length: 40 }).notNull(),
  quantity: integer("quantity").default(1).notNull(),
  acquiredAt: timestamp("acquired_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_game_companions_user_game_item").on(table.userId, table.gameId, table.itemId),
  index("idx_game_companions_user_game").on(table.userId, table.gameId),
]);

export const gameCompanionLoadouts = pgTable("game_companion_loadouts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  companionId: varchar("companion_id", { length: 40 }),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_game_companion_loadouts_user_game").on(table.userId, table.gameId),
]);

export const gameMemeWallet = pgTable("game_meme_wallet", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  fragments: integer("fragments").default(0).notNull(),
  crates: integer("crates").default(0).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_game_meme_wallet_user_game").on(table.userId, table.gameId),
]);

export const gameCosmeticWallet = pgTable("game_cosmetic_wallet", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  fragments: integer("fragments").default(0).notNull(),
  crates: integer("crates").default(0).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_game_cosmetic_wallet_user_game").on(table.userId, table.gameId),
]);

export const gameCrateOpenings = pgTable("game_crate_openings", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  itemId: varchar("item_id", { length: 40 }).notNull(),
  rarity: varchar("rarity", { length: 20 }).notNull(),
  source: varchar("source", { length: 20 }).default("crate").notNull(),
  openedAt: timestamp("opened_at").defaultNow().notNull(),
}, (table) => [
  index("idx_game_crate_openings_user_game").on(table.userId, table.gameId),
]);

export const shopItemPrices = pgTable("shop_item_prices", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id),
  itemId: varchar("item_id", { length: 60 }).notNull(),
  currency: varchar("currency", { length: 10 }).default("ash").notNull(),
  priceAsh: integer("price_ash").default(0).notNull(),
  priceTnj: integer("price_tnj").default(0).notNull(),
  priceUsdCents: integer("price_usd_cents").default(0).notNull(),
  enabled: boolean("enabled").default(true).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_shop_item_prices_game_item").on(table.gameId, table.itemId),
]);

export const basementColumns = pgTable("basement_columns", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id),
  slot: integer("slot").notNull(),
  tokenCa: varchar("token_ca", { length: 64 }),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_basement_columns_game_slot").on(table.gameId, table.slot),
]);

export const eventConfigs = pgTable("event_configs", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id),
  eventId: varchar("event_id", { length: 40 }).notNull(),
  enabled: boolean("enabled").default(false).notNull(),
  title: varchar("title", { length: 60 }),
  tagline: varchar("tagline", { length: 60 }),
  description: text("description"),
  rewardText: varchar("reward_text", { length: 240 }),
  scheduleNote: varchar("schedule_note", { length: 120 }),

  startsAt: timestamp("starts_at"),
  endsAt: timestamp("ends_at"),
  repeatDays: integer("repeat_days").default(0).notNull(),
  minParty: integer("min_party").default(1).notNull(),
  maxParty: integer("max_party").default(4).notNull(),
  cooldownMinutes: integer("cooldown_minutes").default(60).notNull(),
  ashPerWave: integer("ash_per_wave").default(25).notNull(),
  xpPerWave: integer("xp_per_wave").default(50).notNull(),
  ashCap: integer("ash_cap").default(1500).notNull(),
  xpCap: integer("xp_cap").default(3000).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_event_configs_game_event").on(table.gameId, table.eventId),
]);

export const eventRuns = pgTable("event_runs", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id),
  eventId: varchar("event_id", { length: 40 }).notNull(),
  userId: uuid("user_id").notNull().references(() => users.id),
  wallet: varchar("wallet", { length: 44 }).notNull(),
  wavesCleared: integer("waves_cleared").notNull(),
  partySize: integer("party_size").default(1).notNull(),
  durationSeconds: integer("duration_seconds").default(0).notNull(),
  ashAwarded: integer("ash_awarded").default(0).notNull(),
  xpAwarded: integer("xp_awarded").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_event_runs_board").on(table.gameId, table.eventId, table.wavesCleared),
  index("idx_event_runs_user").on(table.userId),
]);

export const factionQuests = pgTable("faction_quests", {
  id: uuid("id").primaryKey().defaultRandom(),
  factionId: uuid("faction_id").notNull().references(() => factions.id, { onDelete: "cascade" }),
  gameId: uuid("game_id").notNull().references(() => games.id),
  createdByUserId: uuid("created_by_user_id").notNull().references(() => users.id),
  createdByWallet: varchar("created_by_wallet", { length: 44 }).notNull(),
  questType: varchar("quest_type", { length: 30 }).default("x_post_view").notNull(),
  targetUrl: varchar("target_url", { length: 512 }).notNull(),
  rewardAsh: integer("reward_ash").notNull(),
  slotsTotal: integer("slots_total").notNull(),
  slotsClaimed: integer("slots_claimed").default(0).notNull(),
  bankAsh: integer("bank_ash").notNull(),
  paidOutAsh: integer("paid_out_ash").default(0).notNull(),
  listingFeeAsh: integer("listing_fee_ash").default(0).notNull(),
  status: varchar("status", { length: 20 }).default("active").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
}, (table) => [
  index("idx_faction_quests_game_status").on(table.gameId, table.status),
  index("idx_faction_quests_faction").on(table.factionId),
]);

export const factionQuestCompletions = pgTable("faction_quest_completions", {
  id: uuid("id").primaryKey().defaultRandom(),
  questId: uuid("quest_id").notNull().references(() => factionQuests.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  wallet: varchar("wallet", { length: 44 }).notNull(),
  rewardAsh: integer("reward_ash").notNull(),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_faction_quest_completions_quest_user").on(table.questId, table.userId),
  index("idx_faction_quest_completions_user").on(table.userId),
]);

export const personalRooms = pgTable("personal_rooms", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  access: varchar("access", { length: 12 }).default("public").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_personal_rooms_user_game").on(table.userId, table.gameId),
]);

export const roomInvites = pgTable("room_invites", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerType: varchar("owner_type", { length: 10 }).notNull(),
  ownerId: uuid("owner_id").notNull(),
  invitedUserId: uuid("invited_user_id").notNull().references(() => users.id),
  usesLeft: integer("uses_left"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_room_invites_unique").on(table.ownerType, table.ownerId, table.invitedUserId),
  index("idx_room_invites_user").on(table.invitedUserId),
]);

export const placedFurniture = pgTable("placed_furniture", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  factionId: uuid("faction_id").notNull().references(() => factions.id, { onDelete: "cascade" }),
  itemId: varchar("item_id", { length: 50 }).notNull(),
  positionX: varchar("position_x", { length: 20 }).notNull(),
  positionY: varchar("position_y", { length: 20 }).notNull(),
  positionZ: varchar("position_z", { length: 20 }).notNull(),
  rotation: varchar("rotation", { length: 20 }).default("0").notNull(),
  contentType: varchar("content_type", { length: 10 }),
  textContent: varchar("text_content", { length: 200 }),
  drawingUrl: varchar("drawing_url", { length: 512 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  contentSetAt: timestamp("content_set_at"),
}, (table) => [
  index("idx_placed_furniture_faction").on(table.factionId),
  index("idx_placed_furniture_user").on(table.userId),
]);

export const roomLayouts = pgTable("room_layouts", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id),
  ownerType: varchar("owner_type", { length: 10 }).notNull(),
  ownerId: uuid("owner_id").notNull(),
  revision: integer("revision").default(1).notNull(),
  data: jsonb("data").notNull(),
  updatedByUserId: uuid("updated_by_user_id").references(() => users.id),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_room_layouts_owner").on(table.gameId, table.ownerType, table.ownerId),
]);

export const trades = pgTable("trades", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id),
  sellerId: uuid("seller_id").notNull().references(() => users.id),
  sellerWallet: varchar("seller_wallet", { length: 44 }).notNull(),
  buyerId: uuid("buyer_id").notNull().references(() => users.id),
  buyerWallet: varchar("buyer_wallet", { length: 44 }).notNull(),
  itemId: varchar("item_id", { length: 50 }).notNull(),
  itemName: varchar("item_name", { length: 100 }).notNull(),
  quantity: integer("quantity").notNull().default(1),
  priceTnj: bigint("price_tnj", { mode: "number" }).notNull(),
  txSignature: varchar("tx_signature", { length: 88 }).notNull().unique(),
  status: varchar("status", { length: 20 }).notNull(),
  failureReason: text("failure_reason"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_trades_game").on(table.gameId),
  index("idx_trades_seller").on(table.sellerId),
  index("idx_trades_buyer").on(table.buyerId),
  index("idx_trades_tx").on(table.txSignature),
  index("idx_trades_created").on(table.createdAt),
]);

export const shopPurchases = pgTable("shop_purchases", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id),
  userId: uuid("user_id").notNull().references(() => users.id),
  wallet: varchar("wallet", { length: 44 }).notNull(),
  itemId: varchar("item_id", { length: 60 }).notNull(),
  quantity: integer("quantity").notNull().default(1),
  priceTnj: bigint("price_tnj", { mode: "number" }).notNull(),
  txSignature: varchar("tx_signature", { length: 100 }).notNull().unique(),
  status: varchar("status", { length: 20 }).notNull(),
  failureReason: text("failure_reason"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_shop_purchases_user").on(table.userId),
  index("idx_shop_purchases_game").on(table.gameId),
  index("idx_shop_purchases_tx").on(table.txSignature),
]);

export const friendships = pgTable("friendships", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  friendUserId: uuid("friend_user_id").notNull().references(() => users.id),
  status: varchar("status", { length: 20 }).default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  respondedAt: timestamp("responded_at"),
}, (table) => [
  uniqueIndex("idx_friendships_pair").on(table.userId, table.friendUserId),
  index("idx_friendships_user").on(table.userId),
  index("idx_friendships_friend").on(table.friendUserId),
]);

export const playerBlocks = pgTable("player_blocks", {
  id: uuid("id").primaryKey().defaultRandom(),
  blockerUserId: uuid("blocker_user_id").notNull().references(() => users.id),
  blockedUserId: uuid("blocked_user_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_player_blocks_pair").on(table.blockerUserId, table.blockedUserId),
  index("idx_player_blocks_blocker").on(table.blockerUserId),
]);

export const mailMessages = pgTable("mail_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  senderUserId: uuid("sender_user_id").notNull().references(() => users.id),
  senderWallet: varchar("sender_wallet", { length: 44 }).notNull(),
  recipientUserId: uuid("recipient_user_id").notNull().references(() => users.id),
  subject: varchar("subject", { length: 100 }).notNull(),
  body: text("body").notNull(),
  subjectKey: varchar("subject_key", { length: 80 }),
  bodyKey: varchar("body_key", { length: 80 }),
  bodyVars: jsonb("body_vars"),
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_mail_recipient").on(table.recipientUserId),
  index("idx_mail_sender").on(table.senderUserId),
]);

export const chatMessages = pgTable("chat_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id),
  senderUserId: uuid("sender_user_id").notNull().references(() => users.id),
  senderWallet: varchar("sender_wallet", { length: 44 }).notNull(),
  senderNickname: varchar("sender_nickname", { length: 30 }).notNull(),
  factionId: uuid("faction_id"),
  message: varchar("message", { length: 500 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  deletedAt: timestamp("deleted_at"),
  deletedByAdminWallet: varchar("deleted_by_admin_wallet", { length: 44 }),
}, (table) => [
  index("idx_chat_messages_game_created").on(table.gameId, table.createdAt),
  index("idx_chat_messages_sender").on(table.senderUserId),
]);

export const userAchievements = pgTable("user_achievements", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  achievementKey: varchar("achievement_key", { length: 40 }).notNull(),
  unlockedAt: timestamp("unlocked_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_user_achievements_user_game_key").on(table.userId, table.gameId, table.achievementKey),
  index("idx_user_achievements_user_game").on(table.userId, table.gameId),
]);

export const appSettings = pgTable("app_settings", {
  key: varchar("key", { length: 50 }).primaryKey(),
  value: text("value"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const supportTickets = pgTable("support_tickets", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  wallet: varchar("wallet", { length: 44 }).notNull(),
  subject: varchar("subject", { length: 100 }).notNull().default(""),
  message: text("message").notNull(),
  status: varchar("status", { length: 20 }).default("open").notNull(),
  reply: text("reply"),
  repliedAt: timestamp("replied_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_support_tickets_status").on(table.status),
  index("idx_support_tickets_user").on(table.userId),
]);

export const tournaments = pgTable("tournaments", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id),
  kind: varchar("kind", { length: 20 }).notNull(),
  title: varchar("title", { length: 80 }).notNull(),
  description: text("description").default("").notNull(),
  rulesText: text("rules_text").default("").notNull(),
  rewardAmount: numeric("reward_amount", { precision: 20, scale: 6 }).default("0").notNull(),
  rewardCurrency: varchar("reward_currency", { length: 8 }).default("USDC").notNull(),
  rewardNote: varchar("reward_note", { length: 240 }).default("").notNull(),
  accent: varchar("accent", { length: 9 }).default("#f0b95c").notNull(),
  maxEntries: integer("max_entries").default(0).notNull(),
  startsAt: timestamp("starts_at").notNull(),
  endsAt: timestamp("ends_at").notNull(),
  status: varchar("status", { length: 12 }).default("draft").notNull(),

  winnerEntryId: uuid("winner_entry_id"),
  winnerDecidedAt: timestamp("winner_decided_at"),

  paidAt: timestamp("paid_at"),
  payoutRef: varchar("payout_ref", { length: 200 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_tournaments_game_status").on(table.gameId, table.status),
  index("idx_tournaments_game_ends").on(table.gameId, table.endsAt),
]);

export const tournamentEntries = pgTable("tournament_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  tournamentId: uuid("tournament_id").notNull().references(() => tournaments.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id),
  gameId: uuid("game_id").notNull().references(() => games.id),
  wallet: varchar("wallet", { length: 44 }).notNull(),
  nickname: varchar("nickname", { length: 30 }),

  skinUrl: varchar("skin_url", { length: 512 }),
  shotUrl: varchar("shot_url", { length: 512 }),
  xPostUrl: varchar("x_post_url", { length: 512 }),
  xpAtJoin: integer("xp_at_join").default(0).notNull(),
  xpGained: integer("xp_gained").default(0).notNull(),
  likeCount: integer("like_count").default(0).notNull(),
  status: varchar("status", { length: 12 }).default("joined").notNull(),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
  submittedAt: timestamp("submitted_at"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_tournament_entries_tournament_user").on(table.tournamentId, table.userId),
  index("idx_tournament_entries_board").on(table.tournamentId, table.likeCount),
  index("idx_tournament_entries_user").on(table.userId),
]);

export const tournamentLikes = pgTable("tournament_likes", {
  id: uuid("id").primaryKey().defaultRandom(),
  tournamentId: uuid("tournament_id").notNull().references(() => tournaments.id, { onDelete: "cascade" }),
  entryId: uuid("entry_id").notNull().references(() => tournamentEntries.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_tournament_likes_tournament_user").on(table.tournamentId, table.userId),
  index("idx_tournament_likes_entry").on(table.entryId),
]);

export const factionLedger = pgTable("faction_ledger", {
  id: uuid("id").primaryKey().defaultRandom(),
  factionId: uuid("faction_id").notNull().references(() => factions.id, { onDelete: "cascade" }),
  gameId: uuid("game_id").notNull().references(() => games.id),
  kind: varchar("kind", { length: 24 }).notNull(),
  ash: integer("ash").default(0).notNull(),
  companionFragments: integer("companion_fragments").default(0).notNull(),
  cosmeticFragments: integer("cosmetic_fragments").default(0).notNull(),
  userId: uuid("user_id").references(() => users.id),
  note: varchar("note", { length: 120 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_faction_ledger_faction_created").on(table.factionId, table.createdAt),
  index("idx_faction_ledger_user").on(table.userId),
]);

export const factionWars = pgTable("faction_wars", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id),
  declarerFactionId: uuid("declarer_faction_id").notNull().references(() => factions.id, { onDelete: "cascade" }),
  defenderFactionId: uuid("defender_faction_id").notNull().references(() => factions.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 16 }).default("active").notNull(),
  stakeAsh: integer("stake_ash").default(0).notNull(),
  declarerHeartHp: integer("declarer_heart_hp").default(0).notNull(),
  defenderHeartHp: integer("defender_heart_hp").default(0).notNull(),
  heartMaxHp: integer("heart_max_hp").default(0).notNull(),
  winnerFactionId: uuid("winner_faction_id").references(() => factions.id),
  endedBy: varchar("ended_by", { length: 16 }),
  declaredByUserId: uuid("declared_by_user_id").references(() => users.id),
  declaredAt: timestamp("declared_at").defaultNow().notNull(),
  endedAt: timestamp("ended_at"),
}, (table) => [
  index("idx_faction_wars_declarer").on(table.declarerFactionId, table.status),
  index("idx_faction_wars_defender").on(table.defenderFactionId, table.status),
  index("idx_faction_wars_game_status").on(table.gameId, table.status),
]);

export const factionWarSides = pgTable("faction_war_sides", {
  id: uuid("id").primaryKey().defaultRandom(),
  warId: uuid("war_id").notNull().references(() => factionWars.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id),
  sideFactionId: uuid("side_faction_id").references(() => factions.id),
  paidAsh: integer("paid_ash").default(0).notNull(),
  chosenAt: timestamp("chosen_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_faction_war_sides_war_user").on(table.warId, table.userId),
  index("idx_faction_war_sides_user").on(table.userId),
]);

export const factionBoosts = pgTable("faction_boosts", {
  id: uuid("id").primaryKey().defaultRandom(),
  factionId: uuid("faction_id").notNull().references(() => factions.id, { onDelete: "cascade" }),
  gameId: uuid("game_id").notNull().references(() => games.id),
  boostId: varchar("boost_id", { length: 32 }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  purchasedByUserId: uuid("purchased_by_user_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("idx_faction_boosts_faction_boost").on(table.factionId, table.boostId),
  index("idx_faction_boosts_expires").on(table.expiresAt),
]);

export const influenceEntries = pgTable("influence_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  gameId: uuid("game_id").notNull().references(() => games.id),
  userId: uuid("user_id").notNull().references(() => users.id),
  wallet: varchar("wallet", { length: 44 }).notNull(),
  factionId: uuid("faction_id").references(() => factions.id, { onDelete: "set null" }),
  recipientWallet: varchar("recipient_wallet", { length: 44 }),
  currency: varchar("currency", { length: 8 }).notNull(),
  amount: numeric("amount", { precision: 20, scale: 6 }).default("0").notNull(),
  tx: varchar("tx", { length: 88 }),
  credited: boolean("credited").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_influence_entries_game_created").on(table.gameId, table.createdAt),
  index("idx_influence_entries_faction").on(table.factionId),
  index("idx_influence_entries_user").on(table.userId),
  uniqueIndex("idx_influence_entries_tx").on(table.tx),
]);

export const usersRelations = relations(users, ({ many }) => ({
  licenses: many(gameLicenses),
  purchases: many(marketplacePurchases),
  boughtItems: many(marketplaceTransactions, { relationName: "buyer" }),
  soldItems: many(marketplaceTransactions, { relationName: "seller" }),
  tradesSold: many(trades, { relationName: "trade_seller" }),
  tradesBought: many(trades, { relationName: "trade_buyer" }),
  forumPosts: many(forumPosts),
  forumComments: many(forumComments),
  reviews: many(gameReviews),
  gameProgress: many(gameProgress),
  gameNicknames: many(gameNicknames),
  gameBuildings: many(gameBuildings),
  gameInventories: many(gameInventories),
  gameStatistics: many(gameStatistics),
  characterProgression: many(gameCharacterProgression),
  achievements: many(userAchievements),
}));

export const gamesRelations = relations(games, ({ many, one }) => ({
  licenses: many(gameLicenses),
  lots: many(marketplaceLots),
  screenshots: many(gameScreenshots),
  videos: many(gameVideos),
  descriptions: many(gameDescriptions),
  features: many(gameFeatures),
  systemRequirements: many(gameSystemRequirements),
  reviews: many(gameReviews),
  tags: many(gameTags),
  stats: one(gameStats),
}));

export const gameLicensesRelations = relations(gameLicenses, ({ one }) => ({
  user: one(users, { fields: [gameLicenses.userId], references: [users.id] }),
  game: one(games, { fields: [gameLicenses.gameId], references: [games.id] }),
}));

export const tradesRelations = relations(trades, ({ one }) => ({
  seller: one(users, { fields: [trades.sellerId], references: [users.id], relationName: "trade_seller" }),
  buyer: one(users, { fields: [trades.buyerId], references: [users.id], relationName: "trade_buyer" }),
}));

export const marketplaceLotsRelations = relations(marketplaceLots, ({ one, many }) => ({
  game: one(games, {
    fields: [marketplaceLots.gameId],
    references: [games.id],
  }),
  purchases: many(marketplacePurchases),
  transactions: many(marketplaceTransactions),
}));

export const marketplaceTransactionsRelations = relations(marketplaceTransactions, ({ one }) => ({
  lot: one(marketplaceLots, {
    fields: [marketplaceTransactions.lotId],
    references: [marketplaceLots.id],
  }),
  buyer: one(users, {
    fields: [marketplaceTransactions.buyerId],
    references: [users.id],
  }),
  seller: one(users, {
    fields: [marketplaceTransactions.sellerId],
    references: [users.id],
  }),
}));

export const marketplacePurchasesRelations = relations(marketplacePurchases, ({ one }) => ({
  user: one(users, {
    fields: [marketplacePurchases.userId],
    references: [users.id],
  }),
  lot: one(marketplaceLots, {
    fields: [marketplacePurchases.lotId],
    references: [marketplaceLots.id],
  }),
}));

export const gameScreenshotsRelations = relations(gameScreenshots, ({ one }) => ({
  game: one(games, { fields: [gameScreenshots.gameId], references: [games.id] }),
}));

export const gameVideosRelations = relations(gameVideos, ({ one }) => ({
  game: one(games, { fields: [gameVideos.gameId], references: [games.id] }),
}));

export const gameDescriptionsRelations = relations(gameDescriptions, ({ one }) => ({
  game: one(games, { fields: [gameDescriptions.gameId], references: [games.id] }),
}));

export const gameFeaturesRelations = relations(gameFeatures, ({ one }) => ({
  game: one(games, { fields: [gameFeatures.gameId], references: [games.id] }),
}));

export const gameSystemRequirementsRelations = relations(gameSystemRequirements, ({ one }) => ({
  game: one(games, { fields: [gameSystemRequirements.gameId], references: [games.id] }),
}));

export const gameReviewsRelations = relations(gameReviews, ({ one }) => ({
  game: one(games, { fields: [gameReviews.gameId], references: [games.id] }),
  user: one(users, { fields: [gameReviews.userId], references: [users.id] }),
}));

export const gameTagsRelations = relations(gameTags, ({ one }) => ({
  game: one(games, { fields: [gameTags.gameId], references: [games.id] }),
}));

export const gameStatsRelations = relations(gameStats, ({ one }) => ({
  game: one(games, { fields: [gameStats.gameId], references: [games.id] }),
}));

export const forumPostsRelations = relations(forumPosts, ({ one, many }) => ({
  user: one(users, {
    fields: [forumPosts.userId],
    references: [users.id],
  }),
  comments: many(forumComments),
}));

export const forumCommentsRelations = relations(forumComments, ({ one }) => ({
  post: one(forumPosts, {
    fields: [forumComments.postId],
    references: [forumPosts.id],
  }),
  user: one(users, {
    fields: [forumComments.userId],
    references: [users.id],
  }),
  parent: one(forumComments, {
    fields: [forumComments.parentId],
    references: [forumComments.id],
  }),
}));

export const gameProgressRelations = relations(gameProgress, ({ one }) => ({
  user: one(users, { fields: [gameProgress.userId], references: [users.id] }),
  game: one(games, { fields: [gameProgress.gameId], references: [games.id] }),
}));

export const gameNicknamesRelations = relations(gameNicknames, ({ one }) => ({
  user: one(users, { fields: [gameNicknames.userId], references: [users.id] }),
  game: one(games, { fields: [gameNicknames.gameId], references: [games.id] }),
}));

export const gameBuildingsRelations = relations(gameBuildings, ({ one }) => ({
  user: one(users, { fields: [gameBuildings.userId], references: [users.id] }),
  game: one(games, { fields: [gameBuildings.gameId], references: [games.id] }),
}));

export const gameInventoriesRelations = relations(gameInventories, ({ one }) => ({
  user: one(users, { fields: [gameInventories.userId], references: [users.id] }),
  game: one(games, { fields: [gameInventories.gameId], references: [games.id] }),
}));

export const gameStatisticsRelations = relations(gameStatistics, ({ one }) => ({
  user: one(users, { fields: [gameStatistics.userId], references: [users.id] }),
  game: one(games, { fields: [gameStatistics.gameId], references: [games.id] }),
}));

export const factionsRelations = relations(factions, ({ one, many }) => ({
  game: one(games, { fields: [factions.gameId], references: [games.id] }),
  founder: one(users, { fields: [factions.founderUserId], references: [users.id] }),
  verifiedCreator: one(users, { fields: [factions.verifiedCreatorUserId], references: [users.id] }),
  members: many(factionMembers),
  taskLog: many(factionTaskLog),
  quests: many(factionQuests),
}));

export const factionMembersRelations = relations(factionMembers, ({ one }) => ({
  faction: one(factions, { fields: [factionMembers.factionId], references: [factions.id] }),
  user: one(users, { fields: [factionMembers.userId], references: [users.id] }),
  game: one(games, { fields: [factionMembers.gameId], references: [games.id] }),
}));

export const factionTaskLogRelations = relations(factionTaskLog, ({ one }) => ({
  faction: one(factions, { fields: [factionTaskLog.factionId], references: [factions.id] }),
  rewardUser: one(users, { fields: [factionTaskLog.rewardUserId], references: [users.id] }),
}));

export const gameCosmeticsRelations = relations(gameCosmetics, ({ one }) => ({
  user: one(users, { fields: [gameCosmetics.userId], references: [users.id] }),
  game: one(games, { fields: [gameCosmetics.gameId], references: [games.id] }),
}));

export const gameCosmeticLoadoutsRelations = relations(gameCosmeticLoadouts, ({ one }) => ({
  user: one(users, { fields: [gameCosmeticLoadouts.userId], references: [users.id] }),
  game: one(games, { fields: [gameCosmeticLoadouts.gameId], references: [games.id] }),
}));

export const gameCompanionsRelations = relations(gameCompanions, ({ one }) => ({
  user: one(users, { fields: [gameCompanions.userId], references: [users.id] }),
  game: one(games, { fields: [gameCompanions.gameId], references: [games.id] }),
}));

export const gameCompanionLoadoutsRelations = relations(gameCompanionLoadouts, ({ one }) => ({
  user: one(users, { fields: [gameCompanionLoadouts.userId], references: [users.id] }),
  game: one(games, { fields: [gameCompanionLoadouts.gameId], references: [games.id] }),
}));

export const gameMemeWalletRelations = relations(gameMemeWallet, ({ one }) => ({
  user: one(users, { fields: [gameMemeWallet.userId], references: [users.id] }),
  game: one(games, { fields: [gameMemeWallet.gameId], references: [games.id] }),
}));

export const gameCrateOpeningsRelations = relations(gameCrateOpenings, ({ one }) => ({
  user: one(users, { fields: [gameCrateOpenings.userId], references: [users.id] }),
  game: one(games, { fields: [gameCrateOpenings.gameId], references: [games.id] }),
}));

export const shopItemPricesRelations = relations(shopItemPrices, ({ one }) => ({
  game: one(games, { fields: [shopItemPrices.gameId], references: [games.id] }),
}));

export const basementColumnsRelations = relations(basementColumns, ({ one }) => ({
  game: one(games, { fields: [basementColumns.gameId], references: [games.id] }),
}));

export const eventConfigsRelations = relations(eventConfigs, ({ one }) => ({
  game: one(games, { fields: [eventConfigs.gameId], references: [games.id] }),
}));

export const eventRunsRelations = relations(eventRuns, ({ one }) => ({
  game: one(games, { fields: [eventRuns.gameId], references: [games.id] }),
  user: one(users, { fields: [eventRuns.userId], references: [users.id] }),
}));

export const factionQuestsRelations = relations(factionQuests, ({ one, many }) => ({
  faction: one(factions, { fields: [factionQuests.factionId], references: [factions.id] }),
  game: one(games, { fields: [factionQuests.gameId], references: [games.id] }),
  createdBy: one(users, { fields: [factionQuests.createdByUserId], references: [users.id] }),
  completions: many(factionQuestCompletions),
}));

export const factionQuestCompletionsRelations = relations(factionQuestCompletions, ({ one }) => ({
  quest: one(factionQuests, { fields: [factionQuestCompletions.questId], references: [factionQuests.id] }),
  user: one(users, { fields: [factionQuestCompletions.userId], references: [users.id] }),
}));

export const friendshipsRelations = relations(friendships, ({ one }) => ({
  requester: one(users, {
    fields: [friendships.userId],
    references: [users.id],
    relationName: "friendRequester",
  }),
  recipient: one(users, {
    fields: [friendships.friendUserId],
    references: [users.id],
    relationName: "friendRecipient",
  }),
}));

export const playerBlocksRelations = relations(playerBlocks, ({ one }) => ({
  blocker: one(users, {
    fields: [playerBlocks.blockerUserId],
    references: [users.id],
    relationName: "playerBlocksBlocker",
  }),
  blocked: one(users, {
    fields: [playerBlocks.blockedUserId],
    references: [users.id],
    relationName: "playerBlocksBlocked",
  }),
}));

export const mailMessagesRelations = relations(mailMessages, ({ one }) => ({
  sender: one(users, {
    fields: [mailMessages.senderUserId],
    references: [users.id],
    relationName: "mailSender",
  }),
  recipient: one(users, {
    fields: [mailMessages.recipientUserId],
    references: [users.id],
    relationName: "mailRecipient",
  }),
}));

export const userAchievementsRelations = relations(userAchievements, ({ one }) => ({
  user: one(users, { fields: [userAchievements.userId], references: [users.id] }),
  game: one(games, { fields: [userAchievements.gameId], references: [games.id] }),
}));

export const supportTicketsRelations = relations(supportTickets, ({ one }) => ({
  user: one(users, { fields: [supportTickets.userId], references: [users.id] }),
  game: one(games, { fields: [supportTickets.gameId], references: [games.id] }),
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Game = typeof games.$inferSelect;
export type NewGame = typeof games.$inferInsert;

export type GameLicense = typeof gameLicenses.$inferSelect;
export type NewGameLicense = typeof gameLicenses.$inferInsert;

export type MarketplaceLot = typeof marketplaceLots.$inferSelect;
export type NewMarketplaceLot = typeof marketplaceLots.$inferInsert;

export type MarketplacePurchase = typeof marketplacePurchases.$inferSelect;
export type NewMarketplacePurchase = typeof marketplacePurchases.$inferInsert;

export type MarketplaceTransaction = typeof marketplaceTransactions.$inferSelect;
export type NewMarketplaceTransaction = typeof marketplaceTransactions.$inferInsert;

export type GameScreenshot = typeof gameScreenshots.$inferSelect;
export type NewGameScreenshot = typeof gameScreenshots.$inferInsert;

export type GameVideo = typeof gameVideos.$inferSelect;
export type NewGameVideo = typeof gameVideos.$inferInsert;

export type GameDescription = typeof gameDescriptions.$inferSelect;
export type NewGameDescription = typeof gameDescriptions.$inferInsert;

export type GameSystemRequirement = typeof gameSystemRequirements.$inferSelect;
export type NewGameSystemRequirement = typeof gameSystemRequirements.$inferInsert;

export type GameReview = typeof gameReviews.$inferSelect;
export type NewGameReview = typeof gameReviews.$inferInsert;

export type GameTag = typeof gameTags.$inferSelect;
export type NewGameTag = typeof gameTags.$inferInsert;

export type ForumPost = typeof forumPosts.$inferSelect;
export type NewForumPost = typeof forumPosts.$inferInsert;

export type ForumComment = typeof forumComments.$inferSelect;
export type NewForumComment = typeof forumComments.$inferInsert;

export type GameProgress = typeof gameProgress.$inferSelect;
export type NewGameProgress = typeof gameProgress.$inferInsert;

export type GameNickname = typeof gameNicknames.$inferSelect;
export type NewGameNickname = typeof gameNicknames.$inferInsert;

export type GameBuilding = typeof gameBuildings.$inferSelect;
export type NewGameBuilding = typeof gameBuildings.$inferInsert;

export type GameInventory = typeof gameInventories.$inferSelect;
export type NewGameInventory = typeof gameInventories.$inferInsert;

export type GameStatistic = typeof gameStatistics.$inferSelect;
export type NewGameStatistic = typeof gameStatistics.$inferInsert;

export type Faction = typeof factions.$inferSelect;
export type NewFaction = typeof factions.$inferInsert;

export type FactionMember = typeof factionMembers.$inferSelect;
export type NewFactionMember = typeof factionMembers.$inferInsert;

export type FactionTaskLog = typeof factionTaskLog.$inferSelect;
export type NewFactionTaskLog = typeof factionTaskLog.$inferInsert;

export type Friendship = typeof friendships.$inferSelect;
export type NewFriendship = typeof friendships.$inferInsert;

export type PlayerBlock = typeof playerBlocks.$inferSelect;
export type NewPlayerBlock = typeof playerBlocks.$inferInsert;

export type MailMessage = typeof mailMessages.$inferSelect;
export type NewMailMessage = typeof mailMessages.$inferInsert;

export type UserAchievement = typeof userAchievements.$inferSelect;
export type NewUserAchievement = typeof userAchievements.$inferInsert;

export type GameCharacterProgression = typeof gameCharacterProgression.$inferSelect;
export type NewGameCharacterProgression = typeof gameCharacterProgression.$inferInsert;

export type AppSetting = typeof appSettings.$inferSelect;
export type NewAppSetting = typeof appSettings.$inferInsert;

export type EventConfig = typeof eventConfigs.$inferSelect;
export type NewEventConfig = typeof eventConfigs.$inferInsert;

export type EventRun = typeof eventRuns.$inferSelect;
export type NewEventRun = typeof eventRuns.$inferInsert;

export type SupportTicket = typeof supportTickets.$inferSelect;
export type NewSupportTicket = typeof supportTickets.$inferInsert;

export type Tournament = typeof tournaments.$inferSelect;
export type NewTournament = typeof tournaments.$inferInsert;

export type TournamentEntry = typeof tournamentEntries.$inferSelect;
export type NewTournamentEntry = typeof tournamentEntries.$inferInsert;

export type TournamentLike = typeof tournamentLikes.$inferSelect;
export type NewTournamentLike = typeof tournamentLikes.$inferInsert;

export type InfluenceEntry = typeof influenceEntries.$inferSelect;
export type NewInfluenceEntry = typeof influenceEntries.$inferInsert;

export type FactionLedgerEntry = typeof factionLedger.$inferSelect;
export type NewFactionLedgerEntry = typeof factionLedger.$inferInsert;

export const tanjoPetPlayers = pgTable("tanjo_pet_players", {
  userId: uuid("user_id").primaryKey().references(() => users.id),
  revision: bigint("revision", { mode: "number" }).default(0).notNull(),
  activeCompanionId: uuid("active_companion_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
export const tanjoPetCompanions = pgTable("tanjo_pet_companions", {
  id: uuid("id").primaryKey(),
  userId: uuid("user_id").references(() => tanjoPetPlayers.userId).notNull(),
  species: integer("species").notNull(),
  selection: jsonb("selection").notNull(),
  name: varchar("name", { length: 96 }),
  nameMode: varchar("name_mode", { length: 12 }),
  progress: jsonb("progress").notNull(),
  level100At: timestamp("level100_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  uniqueIndex("tanjo_pet_companion_owner").on(t.userId,t.id),
  index("tanjo_pet_companions_owner_time").on(t.userId,t.createdAt,t.id),
]);
export const tanjoPetMail = pgTable("tanjo_pet_mail", {
  id: uuid("id").primaryKey(),
  userId: uuid("user_id").notNull(),
  companionId: uuid("companion_id").notNull(),
  internalId: varchar("internal_id", { length: 90 }).notNull(),
  message: jsonb("message").notNull(),
  read: boolean("read").default(false).notNull(),
  claimed: boolean("claimed").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  uniqueIndex("tanjo_pet_mail_once").on(t.companionId,t.internalId),
  index("tanjo_pet_mail_order").on(t.userId,t.companionId,t.createdAt.desc(),t.id.desc()),
]);
export const tanjoPetSummonCredits = pgTable("tanjo_pet_summon_credits", {
  companionId: uuid("companion_id").primaryKey(),
  userId: uuid("user_id").notNull(),
  earnedAt: timestamp("earned_at", { withTimezone: true }).defaultNow().notNull(),
  consumedAt: timestamp("consumed_at", { withTimezone: true }),
  usedForCompanionId: uuid("used_for_companion_id").unique(),
}, (t) => [index("tanjo_pet_credits_open").on(t.userId,t.earnedAt).where(sql`consumed_at IS NULL`)]);
export const tanjoPetOperations = pgTable("tanjo_pet_operations", {
  userId: uuid("user_id").notNull().references(() => tanjoPetPlayers.userId),
  operationId: uuid("operation_id").notNull(),
  requestHash: varchar("request_hash", { length: 64 }).notNull(),
  appliedRevision: bigint("applied_revision", { mode: "number" }).notNull(),
  actionType: varchar("action_type", { length: 24 }).notNull(),
  event: jsonb("event").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [primaryKey({columns:[t.userId,t.operationId]}), index("tanjo_pet_operations_action").on(t.userId,t.actionType,t.createdAt.desc())]);
export const tanjoPetPaymentIntents = pgTable("tanjo_pet_payment_intents", {
  id: uuid("id").primaryKey(),
  userId: uuid("user_id").references(() => tanjoPetPlayers.userId).notNull(),
  payer: varchar("payer", {length:44}).notNull(),
  mint: varchar("mint", {length:44}).notNull(),
  recipient: varchar("recipient", {length:44}).notNull(),
  amountAtomic: numeric("amount_atomic", {precision:20,scale:0}).notNull(),
  decimals: integer("decimals").notNull(),
  usdCents: integer("usd_cents").notNull(),
  priceUsd: text("price_usd").notNull(),
  priceObservedMs: bigint("price_observed_ms", {mode:"number"}).notNull(),
  issuedMs: bigint("issued_ms", {mode:"number"}).notNull(),
  expiresMs: bigint("expires_ms", {mode:"number"}).notNull(),
  selection: jsonb("selection").notNull(),
  memo: varchar("memo", {length:100}).unique().notNull(),
  state: varchar("state", {length:12}).default("open").notNull(),
  usedForCompanionId: uuid("used_for_companion_id").unique(),
  createdAt: timestamp("created_at", {withTimezone:true}).defaultNow().notNull(),
}, (t) => [
  uniqueIndex("tanjo_pet_payment_owner").on(t.userId,t.id),
  index("tanjo_pet_payments_owner_state").on(t.userId,t.state,t.createdAt.desc()),
]);
export const tanjoPetPaymentReceipts = pgTable("tanjo_pet_payment_receipts", {
  signature: varchar("signature", {length:88}).primaryKey(),
  userId: uuid("user_id").notNull(),
  intentId: uuid("intent_id").unique().notNull(),
  amountAtomic: numeric("amount_atomic", {precision:20,scale:0}).notNull(),
  blockTime: bigint("block_time", {mode:"number"}).notNull(),
  verifiedAt: timestamp("verified_at", {withTimezone:true}).defaultNow().notNull(),
});

export const tanjoRpgIdentities=pgTable("tanjo_rpg_identities",{
 id:uuid("id").primaryKey(),siteUserId:uuid("site_user_id").unique().references(()=>users.id),createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow(),linkedAt:timestamp("linked_at",{withTimezone:true}),createdAsGuest:boolean("created_as_guest").notNull().default(false),
},t=>[check("tanjo_rpg_identity_link_check",sql`(${t.siteUserId} IS NULL)=(${t.linkedAt} IS NULL)`)]);
export const tanjoRpgGuestSessions=pgTable("tanjo_rpg_guest_sessions",{
 tokenHash:varchar("token_hash",{length:64}).primaryKey(),identityId:uuid("identity_id").notNull().unique().references(()=>tanjoRpgIdentities.id),createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow(),expiresAt:timestamp("expires_at",{withTimezone:true}).notNull(),
},t=>[check("tanjo_rpg_guest_token_check",sql`${t.tokenHash} ~ '^[a-f0-9]{64}$'`),check("tanjo_rpg_guest_expiry_check",sql`${t.expiresAt}>${t.createdAt}`)]);
export const tanjoRpgPlayers=pgTable("tanjo_rpg_players",{
  userId:uuid("user_id").primaryKey().references(()=>tanjoRpgIdentities.id),
  revision:bigint("revision",{mode:"number"}).notNull().default(0),
  state:jsonb("state").notNull(),
  createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow(),
  updatedAt:timestamp("updated_at",{withTimezone:true}).notNull().defaultNow(),
},t=>[check("tanjo_rpg_players_revision_check",sql`${t.revision} BETWEEN 0 AND 9007199254740991`),check("tanjo_rpg_players_state_check",sql`jsonb_typeof(${t.state})='object' AND ${t.state} ? 'schema' AND ${t.state}->'schema'='1'::jsonb`)]);
export const tanjoRpgOperations=pgTable("tanjo_rpg_operations",{
  userId:uuid("user_id").notNull().references(()=>tanjoRpgPlayers.userId),operationId:uuid("operation_id").notNull(),requestHash:varchar("request_hash",{length:64}).notNull(),revision:bigint("revision",{mode:"number"}).notNull(),actionType:varchar("action_type",{length:32}).notNull(),createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow(),
},t=>[primaryKey({columns:[t.userId,t.operationId]}),check("tanjo_rpg_operations_hash_check",sql`${t.requestHash} ~ '^[0-9a-f]{64}$'`),check("tanjo_rpg_operations_revision_check",sql`${t.revision} BETWEEN 1 AND 9007199254740991`)]);
export const tanjoRpgMail=pgTable("tanjo_rpg_mail",{
  id:uuid("id").primaryKey(),userId:uuid("user_id").notNull().references(()=>tanjoRpgPlayers.userId),eventKey:varchar("event_key",{length:120}).notNull(),kind:varchar("kind",{length:32}).notNull(),payload:jsonb("payload").notNull(),claimed:boolean("claimed").notNull().default(false),read:boolean("read").notNull().default(false),createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow(),
},t=>[uniqueIndex("tanjo_rpg_mail_once").on(t.userId,t.eventKey),index("tanjo_rpg_mail_owner").on(t.userId,t.createdAt.desc(),t.id.desc()),check("tanjo_rpg_mail_payload_check",sql`jsonb_typeof(${t.payload})='object'`)]);
export const tanjoRpgMarket=pgTable("tanjo_rpg_market",{
  id:uuid("id").primaryKey(),sellerId:uuid("seller_id").notNull().references(()=>tanjoRpgPlayers.userId),buyerId:uuid("buyer_id").references(()=>tanjoRpgPlayers.userId),item:varchar("item",{length:32}).notNull(),qty:integer("qty").notNull(),price:integer("price").notNull(),status:varchar("status",{length:12}).notNull().default("open"),createdAt:timestamp("created_at",{withTimezone:true}).notNull().defaultNow(),settledAt:timestamp("settled_at",{withTimezone:true}),
},t=>[index("tanjo_rpg_market_open").on(t.createdAt.desc(),t.id).where(sql`${t.status}='open'`),index("tanjo_rpg_market_seller").on(t.sellerId,t.status),check("tanjo_rpg_market_item_check",sql`${t.item} ~ '^(xp_core|core:(fire|water|earth|air|light|shadow|lightning|arcane):[0-3])$'`),check("tanjo_rpg_market_qty_check",sql`${t.qty} BETWEEN 1 AND 100`),check("tanjo_rpg_market_price_check",sql`${t.price} BETWEEN 1 AND 1000000`),check("tanjo_rpg_market_status_check",sql`${t.status} IN ('open','sold','cancelled')`),check("tanjo_rpg_market_owner_check",sql`${t.buyerId} IS DISTINCT FROM ${t.sellerId}`),check("tanjo_rpg_market_sale_check",sql`(${t.status}='sold')=(${t.buyerId} IS NOT NULL)`),check("tanjo_rpg_market_settled_check",sql`(${t.status}='open')=(${t.settledAt} IS NULL)`)]);

export {btvAccounts,btvEvents,btvOperations,btvDeviceCredentials,btvWalletLinks,btvPairCodes,btvBoostIntents,btvBoostReceipts,btvLinkRequests,btvBoostSignings} from '../../features/beyond-the-veil/server/schema';
