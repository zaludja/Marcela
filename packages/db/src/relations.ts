import { relations } from "drizzle-orm/relations";
import { user, session, account, deviceCategory, device, borrowing, purchaseRequest } from "./schema";

// Vazby mezi tabulkami pro dotazy typu „výpůjčka i se zařízením“. Vygenerováno, názvy jsem přejmenoval na čitelné.

export const sessionRelations = relations(session, ({one}) => ({
	user: one(user, {
		fields: [session.userId],
		references: [user.id]
	}),
}));

export const userRelations = relations(user, ({many}) => ({
	sessions: many(session),
	accounts: many(account),
	confirmedBorrowings: many(borrowing, {
		relationName: "borrowing_confirmedBy_user_id"
	}),
	borrowings: many(borrowing, {
		relationName: "borrowing_userId_user_id"
	}),
	purchaseRequests: many(purchaseRequest),
}));

export const accountRelations = relations(account, ({one}) => ({
	user: one(user, {
		fields: [account.userId],
		references: [user.id]
	}),
}));

export const deviceRelations = relations(device, ({one, many}) => ({
	deviceCategory: one(deviceCategory, {
		fields: [device.categoryId],
		references: [deviceCategory.id]
	}),
	borrowings: many(borrowing),
}));

export const deviceCategoryRelations = relations(deviceCategory, ({many}) => ({
	devices: many(device),
}));

export const borrowingRelations = relations(borrowing, ({one}) => ({
	confirmedByUser: one(user, {
		fields: [borrowing.confirmedBy],
		references: [user.id],
		relationName: "borrowing_confirmedBy_user_id"
	}),
	device: one(device, {
		fields: [borrowing.deviceId],
		references: [device.id]
	}),
	user: one(user, {
		fields: [borrowing.userId],
		references: [user.id],
		relationName: "borrowing_userId_user_id"
	}),
}));

export const purchaseRequestRelations = relations(purchaseRequest, ({one}) => ({
	user: one(user, {
		fields: [purchaseRequest.userId],
		references: [user.id]
	}),
}));