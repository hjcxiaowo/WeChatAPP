/** 地区 / 关键词分离后的搜索参数 */

export function getSearchCity(draft = {}) {
	return String(draft.city || '').trim()
}

/** 酒店名 / 地标 / 机场（可选） */
export function getSearchKeyword(draft = {}) {
	return String(draft.keyword ?? draft.listKeyword ?? '').trim()
}

export function buildHotelListRouteQuery(draft = {}, extra = {}) {
	const cityName = getSearchCity(draft)
	const keyword = getSearchKeyword(draft)
	if (!cityName) {
		return null
	}
	const q = [
		`cityName=${encodeURIComponent(cityName)}`,
		`city=${encodeURIComponent(cityName)}`,
		keyword ? `keyword=${encodeURIComponent(keyword)}` : '',
		`checkIn=${draft.checkIn || ''}`,
		`checkOut=${draft.checkOut || ''}`,
		`roomCount=${draft.rooms ?? 1}`,
		`roomAdults=${draft.adults ?? 2}`,
		`roomChildrens=${draft.children ?? 0}`,
		`nationaltyCode=CN`,
		draft.areaId ? `areaId=${draft.areaId}` : '',
		draft.countryCode
			? `countryCode=${encodeURIComponent(draft.countryCode)}`
			: '',
		extra.from ? `from=${extra.from}` : ''
	].filter(Boolean)
	return q.join('&')
}
