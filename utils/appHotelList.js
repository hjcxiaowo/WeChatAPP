import { resolveAppPagedItems } from '@/utils/appPagedResponse'
import { normalizeHotelFromPrice } from '@/utils/hotelPrice'

export const HOTEL_LIST_PAGE_SIZE = 10

function pickField(obj, ...keys) {
	for (const k of keys) {
		const v = obj[k]
		if (v != null && String(v).trim() !== '') {
			return v
		}
	}
	return ''
}

export function mapHotelListItem(item = {}) {
	const hotelCode = pickField(item, 'hotelCode', 'HotelCode')
	const rawId = item.hotelId ?? item.HotelId
	const id =
		hotelCode ||
		(rawId != null && rawId !== '' ? String(rawId).trim() : '')

	const name =
		pickField(item, 'hotelName', 'HotelName') ||
		pickField(item, 'title', 'Title') ||
		id
	const nameEn = pickField(item, 'hotelNameEn', 'HotelNameEn')

	const fromPrice = normalizeHotelFromPrice(
		item.fromPrice ??
			item.FromPrice ??
			item.lowestPrice ??
			item.LowestPrice ??
			item.totalPriceRMB ??
			item.TotalPriceRMB
	)

	return {
		id,
		name,
		nameEn,
		fromPrice,
		priceAvailable: fromPrice != null,
		currency: item.currency || item.Currency || 'CNY',
		cover: pickField(item, 'cover', 'Cover', 'image', 'Image'),
		star: item.starLevel ?? item.StarLevel ?? item.star ?? item.Star,
		city: pickField(item, 'cityName', 'CityName'),
		address:
			pickField(item, 'address', 'Address') ||
			pickField(item, 'subTitle', 'SubTitle'),
		hotelCode: hotelCode || id,
		hotelId: rawId != null && rawId !== '' ? rawId : '',
		areaId: item.areaId ?? item.AreaId ?? '',
		raw: item
	}
}

const listCache = new Map()

/** 解析列表分页响应 → 卡片数组 */
export function mapHotelListPageResponse(raw, keyword, page, pageSize) {
	const paged = resolveAppPagedItems(raw, keyword, page, pageSize, listCache)
	const list = paged.items
		.map((item) => mapHotelListItem(item))
		.filter((card) => card.id || card.name)

	return {
		list,
		hasMore: paged.hasMore,
		page: paged.page,
		total: paged.total,
		pageSize
	}
}

export function clearHotelListCache(keyword = '') {
	if (keyword) {
		listCache.delete(String(keyword).trim())
	} else {
		listCache.clear()
	}
}
