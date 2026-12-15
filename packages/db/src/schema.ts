import { pgTable, unique, check, text, boolean, timestamp, index, foreignKey, integer, date, pgEnum, uuid } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

// Vygenerováno z databáze příkazem `npm run db:pull`, pak jsem upravil časy na Date, $onUpdate a enableRLS.
// Databázi měním jen migracemi, zdrojové SQL je v docs/db/db.md.

export const borrowingStatus = pgEnum("borrowing_status", ['reserved', 'active', 'returned', 'cancelled'])
export const deviceStatus = pgEnum("device_status", ['available', 'borrowed', 'unavailable'])
export const requestStatus = pgEnum("request_status", ['new', 'approved', 'rejected'])
export const syncStatus = pgEnum("sync_status", ['ok', 'error'])
export const syncTrigger = pgEnum("sync_trigger", ['manual', 'scheduled'])


export const user = pgTable("user", {
	id: uuid().defaultRandom().primaryKey(), // UUID vygeneruje databáze (gen_random_uuid)
	name: text().notNull(),
	email: text().notNull(),
	emailVerified: boolean("email_verified").default(false).notNull(),
	image: text(),
	role: text().default('employee').notNull(),
	externalId: text("external_id"),
	syncedAt: timestamp("synced_at"),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
	unique("user_email_key").on(table.email),
	check("user_role_check", sql`role = ANY (ARRAY['admin'::text, 'employee'::text])`),
]).enableRLS();

export const session = pgTable("session", {
	id: uuid().defaultRandom().primaryKey(), // UUID vygeneruje databáze (gen_random_uuid)
	userId: uuid("user_id").notNull(),
	token: text().notNull(),
	expiresAt: timestamp("expires_at").notNull(),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
	index("session_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "session_user_id_fkey"
		}).onDelete("cascade"),
	unique("session_token_key").on(table.token),
]).enableRLS();

export const account = pgTable("account", {
	id: uuid().defaultRandom().primaryKey(), // UUID vygeneruje databáze (gen_random_uuid)
	userId: uuid("user_id").notNull(),
	accountId: text("account_id").notNull(),
	providerId: text("provider_id").notNull(),
	password: text(),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	idToken: text("id_token"),
	accessTokenExpiresAt: timestamp("access_token_expires_at"),
	refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
	scope: text(),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
	index("account_user_id_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "account_user_id_fkey"
		}).onDelete("cascade"),
]).enableRLS();

export const verification = pgTable("verification", {
	id: uuid().defaultRandom().primaryKey(), // UUID vygeneruje databáze (gen_random_uuid)
	identifier: text().notNull(),
	value: text().notNull(),
	expiresAt: timestamp("expires_at").notNull(),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
	index("verification_identifier_idx").using("btree", table.identifier.asc().nullsLast().op("text_ops")),
]).enableRLS();

export const deviceCategory = pgTable("device_category", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "device_category_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	name: text().notNull(),
}, (table) => [
	unique("device_category_name_key").on(table.name),
]).enableRLS();

export const device = pgTable("device", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "device_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	categoryId: integer("category_id").notNull(),
	name: text().notNull(),
	assetTag: text("asset_tag"),
	serialNumber: text("serial_number"),
	status: deviceStatus().default('available').notNull(),
	note: text(),
	externalId: text("external_id"),
	syncedAt: timestamp("synced_at"),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()), // při úpravě přes Drizzle se nastaví aktuální čas
}, (table) => [
	foreignKey({
			columns: [table.categoryId],
			foreignColumns: [deviceCategory.id],
			name: "device_category_id_fkey"
		}),
	unique("device_asset_tag_key").on(table.assetTag),
]).enableRLS();

// Zákaz překryvu termínů (borrowing_no_overlap) a trigger uvolnění zařízení Drizzle neumí zapsat, jsou jen v databázi.
export const borrowing = pgTable("borrowing", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "borrowing_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	deviceId: integer("device_id").notNull(),
	userId: uuid("user_id").notNull(),
	startDate: date("start_date").notNull(),
	endDate: date("end_date").notNull(),
	status: borrowingStatus().default('active').notNull(),
	returnedAt: timestamp("returned_at"),
	confirmedBy: uuid("confirmed_by"),
	cancelReason: text("cancel_reason"), // důvod, když rezervaci zruší admin (posílá se zaměstnanci e-mailem)
	externalId: text("external_id"),
	syncedAt: timestamp("synced_at"),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => [
	index("borrowing_device_status_idx").using("btree", table.deviceId.asc().nullsLast().op("int4_ops"), table.status.asc().nullsLast().op("enum_ops")),
	index("borrowing_user_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.confirmedBy],
			foreignColumns: [user.id],
			name: "borrowing_confirmed_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.deviceId],
			foreignColumns: [device.id],
			name: "borrowing_device_id_fkey"
		}),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "borrowing_user_id_fkey"
		}).onDelete("cascade"),
	check("borrowing_check", sql`end_date >= start_date`),
]).enableRLS();

export const purchaseRequest = pgTable("purchase_request", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "purchase_request_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	userId: uuid("user_id").notNull(),
	title: text().notNull(),
	description: text(),
	url: text(),
	status: requestStatus().default('new').notNull(),
	adminNote: text("admin_note"),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	resolvedAt: timestamp("resolved_at"),
}, (table) => [
	index("purchase_request_user_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "purchase_request_user_id_fkey"
		}).onDelete("cascade"),
]).enableRLS();

export const syncLog = pgTable("sync_log", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "sync_log_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	startedAt: timestamp("started_at").defaultNow().notNull(),
	finishedAt: timestamp("finished_at"),
	trigger: syncTrigger().notNull(),
	status: syncStatus().notNull(),
	itemsSynced: integer("items_synced").default(0).notNull(),
	errorMessage: text("error_message"),
}).enableRLS();
