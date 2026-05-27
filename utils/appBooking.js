/** 预订 / 预订单 / 订单 与后端联调文档字段对齐 */

import { resolveAppOrderStatusLabel } from '@/config/appOrder'

export function newClientRequestId() {
	return `cr-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function buildComparePriceBody(draft = {}, plan = {}, options = {}) {
	const rate = plan.raw || plan
	const hotelCode = String(draft.hotelId || draft.hotelCode || '').trim()

	return {
		hotelCode,
		checkIn: draft.checkIn || '',
		checkOut: draft.checkOut || '',
		roomCount: draft.rooms ?? 1,
		roomAdults: draft.adults ?? 2,
		roomChildrens: draft.children ?? 0,
		nationaltyCode: 'CN',
		supCode: rate.supCode || '',
		supName: rate.supName || '',
		supRoomCode: rate.supRoomCode || '',
		supRoomNameEn: rate.supRoomNameEn || rate.supRoomName || '',
		supRatePlanId: rate.supRatePlanId || '',
		searchCode: String(rate.searchCode || plan.searchCode || '').trim(),
		supTotalPrice: Number(rate.supTotalPrice) || 0,
		totalPriceRMB: Number(rate.totalPriceRMB) || Number(plan.priceInclTax) || 0,
		isBreakfast: !!rate.isBreakfast,
		freeCancelDate: rate.freeCancelDate || '',
		...(options.clientRequestId
			? { clientRequestId: options.clientRequestId }
			: {})
	}
}

export function mapPreOrderData(data = {}) {
	const totalAmount = Number(data.totalAmount ?? data.TotalAmount) || 0
	const status = data.status || data.Status || 'pending_pay'
	return {
		preOrderId: data.preOrderId || data.PreOrderId || '',
		status,
		statusText: resolveAppOrderStatusLabel(
			status,
			data.statusText || data.StatusText || ''
		),
		expireAt: data.expireAt || data.ExpireAt || '',
		expireSeconds: Number(data.expireSeconds ?? data.ExpireSeconds) || 0,
		totalAmount,
		currency: data.currency || data.Currency || 'CNY',
		hotel: data.hotel || data.Hotel || null,
		room: data.room || data.Room || null,
		stay: data.stay || data.Stay || null
	}
}

/** 写入 bookingDraft 的预订单字段 */
export function preOrderToDraftPatch(pre = {}) {
	return {
		preOrderId: pre.preOrderId || '',
		preOrderStatus: pre.status || '',
		expireAt: pre.expireAt || '',
		expireSeconds: pre.expireSeconds || 0,
		previewTotal: pre.totalAmount || 0,
		currency: pre.currency || 'CNY'
	}
}

export function buildUpdatePreOrderBody(draft = {}) {
	return {
		guest: {
			lastName: draft.guest?.lastName || '',
			firstName: draft.guest?.firstName || '',
			gender: draft.guest?.gender || ''
		},
		contact: {
			phone: draft.contact?.phone || '',
			countryCode: draft.contact?.countryCode || '+86',
			email: draft.contact?.email || '',
			membership: draft.contact?.membership || ''
		},
		specialRequest: draft.specialRequest || ''
	}
}

export function mapConfirmOrderData(data = {}) {
	const status = data.status || data.Status || 'pending_confirm'
	return {
		orderId: data.orderId || data.OrderId || '',
		preOrderId: data.preOrderId || data.PreOrderId || '',
		status,
		statusText: resolveAppOrderStatusLabel(
			status,
			data.statusText || data.StatusText || ''
		),
		totalAmount: Number(data.totalAmount ?? data.TotalAmount) || 0,
		currency: data.currency || data.Currency || 'CNY'
	}
}

export function mapAppOrderData(data = {}) {
	const orderId = data.orderId || data.OrderId || ''
	const status = data.status || data.Status || ''
	return {
		orderId,
		orderCode: data.orderCode || data.OrderCode || orderId,
		preOrderId: data.preOrderId || data.PreOrderId || '',
		status,
		statusText: resolveAppOrderStatusLabel(
			status,
			data.statusText || data.StatusText || ''
		),
		totalAmount: Number(data.totalAmount ?? data.TotalAmount) || 0,
		currency: data.currency || data.Currency || 'CNY',
		availableBalance: Number(data.availableBalance ?? data.AvailableBalance) || 0,
		frozenBalance: Number(data.frozenBalance ?? data.FrozenBalance) || 0,
		hotelName: data.hotelName || data.HotelName || '',
		roomName: data.roomName || data.RoomName || '',
		checkIn: data.checkIn || data.CheckIn || '',
		checkOut: data.checkOut || data.CheckOut || '',
		createTime: data.createTime || data.CreateTime || '',
		payTime: data.payTime || data.PayTime || ''
	}
}
