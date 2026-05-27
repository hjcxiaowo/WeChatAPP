import { reactive, toRaw } from 'vue'
import { decodeQueryParam } from '@/utils/query'
import { getStorage, removeStorage, setStorage } from '@/utils/storage'

const STORAGE_KEY = 'BOOKING_DRAFT_V1'

function formatDate(d) {
	const y = d.getFullYear()
	const m = String(d.getMonth() + 1).padStart(2, '0')
	const day = String(d.getDate()).padStart(2, '0')
	return `${y}-${m}-${day}`
}

function defaultCheckIn() {
	const d = new Date()
	d.setDate(d.getDate() + 1)
	return formatDate(d)
}

function defaultCheckOut() {
	const d = new Date()
	d.setDate(d.getDate() + 2)
	return formatDate(d)
}

function createDefault() {
	return {
		city: '上海',
		region: ['上海市', '上海市', ''],
		checkIn: defaultCheckIn(),
		checkOut: defaultCheckOut(),
		adults: 2,
		children: 0,
		rooms: 1,
		hotelId: '',
		hotelName: '',
		areaId: '',
		areaLevel: '',
		countryCode: '',
		currency: 'CNY',
		roomTypeId: '',
		roomTypeName: '',
		ratePlanId: '',
		ratePlanTitle: '',
		searchCode: '',
		priceInclTax: 0,
		previewTotal: 0,
		previewBreakdown: [],
		preOrderId: '',
		preOrderStatus: '',
		expireAt: '',
		expireSeconds: 0,
		orderId: '',
		orderStatus: '',
		payMethod: 'balance',
		/** 酒店/地标关键词（可选） */
		keyword: '',
		/** @deprecated 请使用 keyword，读写时会同步 */
		listKeyword: '',
		guest: {
			name: '',
			lastName: '',
			firstName: '',
			gender: ''
		},
		contact: {
			phone: '',
			email: '',
			countryCode: '+86',
			membership: '',
			saveContact: true
		},
		specialRequest: '',
		card: { number: '', expiry: '' }
	}
}

/** 使用 reactive，确保页面能响应选中房型/价格计划 */
const state = reactive(createDefault())

function persist() {
	setStorage(STORAGE_KEY, { ...toRaw(state) })
}

function init() {
	const saved = getStorage(STORAGE_KEY, null)
	if (saved && typeof saved === 'object') {
		Object.assign(state, createDefault(), saved)
	}
	if (!state.checkIn) state.checkIn = defaultCheckIn()
	if (!state.checkOut) state.checkOut = defaultCheckOut()
	if (state.city && /%[0-9A-F]{2}/i.test(state.city)) {
		state.city = decodeQueryParam(state.city)
	}
	if (state.listKeyword && !state.keyword) {
		state.keyword = state.listKeyword
	}
	if (state.keyword && !state.listKeyword) {
		state.listKeyword = state.keyword
	}
	persist()
}

function patch(partial) {
	if (!partial || typeof partial !== 'object') return
	const next = { ...partial }
	if (next.keyword != null) {
		next.listKeyword = next.keyword
	}
	if (next.listKeyword != null && next.keyword == null) {
		next.keyword = next.listKeyword
	}
	Object.assign(state, next)
	persist()
}

function setHotel(hotel) {
	if (!hotel) return
	patch({
		hotelId: hotel.id || hotel.hotelId || '',
		hotelName: hotel.name || hotel.hotelName || '',
		currency: hotel.currency || state.currency || 'CNY'
	})
}

function setRoomSelection(selection) {
	if (!selection) return
	patch({
		roomTypeId: selection.roomTypeId || '',
		roomTypeName: selection.roomTypeName || '',
		ratePlanId: selection.ratePlanId || '',
		ratePlanTitle: selection.ratePlanTitle || '',
		searchCode: selection.searchCode || selection.ratePlanId || '',
		priceInclTax: Number(selection.priceInclTax) || 0,
		currency: selection.currency || state.currency || 'CNY'
	})
}

function clearRoomSelection() {
	patch({
		roomTypeId: '',
		roomTypeName: '',
		ratePlanId: '',
		ratePlanTitle: '',
		searchCode: '',
		priceInclTax: 0,
		previewTotal: 0,
		previewBreakdown: [],
		preOrderId: '',
		preOrderStatus: '',
		expireAt: '',
		expireSeconds: 0,
		orderId: '',
		orderStatus: ''
	})
}

function setPreview(preview) {
	if (!preview) return
	const total = Number(preview.total) || 0
	patch({
		previewTotal: total,
		previewBreakdown: preview.breakdown || [],
		currency: preview.currency || state.currency || 'CNY',
		priceInclTax: total
	})
}

function reset() {
	Object.assign(state, createDefault())
	persist()
}

function clearStorage() {
	removeStorage(STORAGE_KEY)
}

function getStayNights() {
	if (!state.checkIn || !state.checkOut) return 1
	const a = new Date(state.checkIn.replace(/-/g, '/'))
	const b = new Date(state.checkOut.replace(/-/g, '/'))
	const diff = Math.round((b - a) / 86400000)
	return diff > 0 ? diff : 1
}

function getDateSummary() {
	return `${state.checkIn || ''} 至 ${state.checkOut || ''} · ${getStayNights()}晚`
}

function getGuestRoomText() {
	return `${state.rooms || 1}间/${(state.adults || 1) + (state.children || 0)}人`
}

function getSearchSummary() {
	const guests = `${state.adults || 1}成人${state.children ? ` ${state.children}儿童` : ''}`
	return `${state.city || '目的地'} · ${getDateSummary()} · ${guests}`
}

export const bookingDraftStore = {
	state,
	init,
	patch,
	setHotel,
	setRoomSelection,
	setPreview,
	clearRoomSelection,
	reset,
	clearStorage,
	getStayNights,
	getDateSummary,
	getGuestRoomText,
	getSearchSummary,
	persist
}
