/** 酒店价格展示：无价不显示 0，统一「暂无报价」 */

export const HOTEL_NO_QUOTE_TEXT = '暂无报价'

export function normalizeHotelFromPrice(raw) {
	const n = Number(raw)
	if (!Number.isFinite(n) || n <= 0) {
		return null
	}
	return n
}

export function isHotelPriceAvailable(itemOrPrice) {
	if (itemOrPrice != null && typeof itemOrPrice === 'object') {
		if (itemOrPrice.priceAvailable === true) return true
		if (itemOrPrice.priceAvailable === false) return false
		return normalizeHotelFromPrice(itemOrPrice.fromPrice) != null
	}
	return normalizeHotelFromPrice(itemOrPrice) != null
}
