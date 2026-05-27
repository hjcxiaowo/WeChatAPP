function formatCancelPolicy(freeCancelDate) {
	if (!freeCancelDate) {
		return '查看取消政策'
	}
	const s = String(freeCancelDate).replace('T', ' ').trim()
	const label = s.length >= 16 ? s.slice(0, 16) : s
	return `${label} 前可免费取消`
}

function mapRateToPlan(rate = {}, draft = {}) {
	const mealType = rate.isBreakfast ? '含早' : '无早'
	const searchCode = String(rate.searchCode || '').trim()
	const planId =
		searchCode ||
		String(rate.supRatePlanId || '').trim() ||
		`${rate.supCode || ''}-${rate.supRoomCode || ''}`

	return {
		ratePlanId: planId,
		title:
			rate.supRoomNameEn ||
			rate.supRoomName ||
			rate.supName ||
			'报价房型',
		titleEn: rate.supRoomNameEn || '',
		subtitle: rate.supName || rate.supCode || '',
		mealType,
		breakfast: mealType,
		benefits: rate.supName ? [String(rate.supName)] : [],
		cancelPolicy: formatCancelPolicy(rate.freeCancelDate),
		priceInclTax: Number(rate.totalPriceRMB) || Number(rate.supTotalPrice) || 0,
		currency: 'CNY',
		isBenefit: false,
		searchCode,
		supCode: rate.supCode || '',
		supRatePlanId: rate.supRatePlanId || '',
		supRoomCode: rate.supRoomCode || '',
		guests: Number(draft.adults) || 2,
		raw: rate
	}
}

function groupRatesToRooms(rates = [], draft = {}) {
	const groups = new Map()

	rates.forEach((rate, idx) => {
		if (!rate || typeof rate !== 'object') {
			return
		}
		const key =
			String(rate.supRoomCode || '').trim() ||
			String(rate.supRoomNameEn || rate.supRoomName || '').trim() ||
			`idx-${idx}`
		if (!groups.has(key)) {
			groups.set(key, { key, sample: rate, plans: [] })
		}
		groups.get(key).plans.push(mapRateToPlan(rate, draft))
	})

	const rooms = []
	groups.forEach((g) => {
		const ratePlans = g.plans.sort(
			(a, b) => (a.priceInclTax || 0) - (b.priceInclTax || 0)
		)
		const parentName =
			g.sample.supRoomNameEn ||
			g.sample.supRoomName ||
			ratePlans[0]?.title ||
			'房型'
		const prices = ratePlans.map((p) => p.priceInclTax).filter((n) => n > 0)
		const fromPrice = prices.length ? Math.min(...prices) : 0

		rooms.push({
			roomTypeId: `app-${g.key}`,
			parentName,
			name: parentName,
			isHuanxingGroup: true,
			area: '',
			guests: Number(draft.adults) || 2,
			bed: '',
			view: '',
			image: '',
			fromPrice,
			ratePlans,
			planCount: ratePlans.length
		})
	})

	return rooms.sort((a, b) => (a.fromPrice || 0) - (b.fromPrice || 0))
}

function pickField(obj, ...keys) {
	for (const k of keys) {
		const v = obj[k]
		if (v != null && String(v).trim() !== '') {
			return v
		}
	}
	return ''
}

/** 将 POST /api/app/hotel/detail-price 的 data 转为详情 + 房型报价列表 */
export function mapAppDetailPriceResponse(data = {}) {
	const draft = {
		adults: data.roomAdults ?? data.roomAdult ?? data.RoomAdults ?? 2,
		children: data.roomChildrens ?? data.roomChildren ?? data.RoomChildrens ?? 0,
		rooms: data.roomCount ?? data.RoomCount ?? 1
	}

	const name =
		String(pickField(data, 'hotelName', 'HotelName')).trim() ||
		String(pickField(data, 'hotelNameEn', 'HotelNameEn')).trim() ||
		'酒店详情'
	const address =
		String(pickField(data, 'address', 'Address')).trim() ||
		String(pickField(data, 'addressEn', 'AddressEn')).trim() ||
		''

	const detail = {
		id: pickField(data, 'hotelCode', 'HotelCode') || String(data.hotelId ?? data.HotelId ?? ''),
		name,
		nameEn: pickField(data, 'hotelNameEn', 'HotelNameEn'),
		address,
		addressEn: pickField(data, 'addressEn', 'AddressEn'),
		city: pickField(data, 'cityName', 'CityName'),
		starLevel: data.starLevel ?? data.StarLevel,
		phone: pickField(data, 'phone', 'Phone'),
		images: [''],
		imageCount: 1,
		latitude: Number(data.latitude) || 0,
		longitude: Number(data.longitude) || 0
	}

	const rates = Array.isArray(data.rates)
		? data.rates
		: Array.isArray(data.Rates)
			? data.Rates
			: []
	const rooms = groupRatesToRooms(rates, draft)

	return {
		detail,
		rooms,
		ratesEmpty: rates.length === 0,
		meta: {
			hotelId: data.hotelId ?? data.HotelId,
			hotelCode: data.hotelCode ?? data.HotelCode,
			checkIn: data.checkIn,
			checkOut: data.checkOut,
			roomCount: data.roomCount,
			roomAdults: data.roomAdults,
			roomChildrens: data.roomChildrens,
			nationaltyCode: data.nationaltyCode
		}
	}
}
