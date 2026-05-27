import { request } from '@/utils/request'
import { parseAppApiBody } from '@/utils/appApiResponse'
import { HOTEL_DETAIL_PRICE_PATH, HOTEL_SEARCH_LIST_PATH } from '@/config/appApi'
import { mapAppDetailPriceResponse } from '@/utils/appHotelDetail'
import {
	mapHotelListPageResponse,
	HOTEL_LIST_PAGE_SIZE,
	clearHotelListCache
} from '@/utils/appHotelList'

export { HOTEL_LIST_PAGE_SIZE, clearHotelListCache }

function buildDetailPriceBody(params = {}) {
	const hotelCode = String(params.hotelCode || params.hotelId || '').trim()
	return {
		hotelCode,
		checkIn: params.checkIn || '',
		checkOut: params.checkOut || '',
		roomCount: params.roomCount ?? params.rooms ?? 1,
		roomAdults: params.roomAdults ?? params.adults ?? 2,
		roomChildrens: params.roomChildrens ?? params.children ?? 0,
		nationaltyCode:
			params.nationaltyCode || params.nationalityCode || 'CN'
	}
}

function buildSearchListBody(params = {}) {
	const cityName = String(params.cityName || params.city || '').trim()
	const keyword = String(
		params.keyword ?? params.listKeyword ?? ''
	).trim()

	return {
		cityName,
		keyword,
		checkIn: params.checkIn || '',
		checkOut: params.checkOut || '',
		roomCount: params.roomCount ?? params.rooms ?? 1,
		roomAdults: params.roomAdults ?? params.adults ?? 2,
		roomChildrens: params.roomChildrens ?? params.children ?? 0,
		nationaltyCode:
			params.nationaltyCode || params.nationalityCode || 'CN',
		page: Math.max(1, Number(params.page) || 1),
		pageSize: Math.max(
			1,
			Number(params.pageSize) || HOTEL_LIST_PAGE_SIZE
		)
	}
}

/**
 * 酒店搜索列表 POST /api/app/hotel/search-list
 * @returns {{ code: 0, data: { list, items, hasMore, page, pageSize, total } }}
 */
export function searchHotelList(params = {}) {
	const body = buildSearchListBody(params)
	if (!body.cityName) {
		return Promise.reject(new Error('请先选择地区'))
	}

	const cacheKey = `${body.cityName}|${body.keyword}|${body.checkIn}|${body.checkOut}`

	return request({
		url: HOTEL_SEARCH_LIST_PATH,
		method: 'POST',
		data: body
	}).then((envelope) => {
		const raw = Array.isArray(envelope) ? envelope : parseAppApiBody(envelope)
		const mapped = mapHotelListPageResponse(
			raw,
			cacheKey,
			body.page,
			body.pageSize
		)
		return {
			code: 0,
			data: {
				...mapped,
				items: mapped.list
			}
		}
	})
}

/** @deprecated 请使用 searchHotelList */
export function queryHotelSearchList(params = {}) {
	return searchHotelList(params)
}

/**
 * 酒店明细 + 查价 POST /api/app/hotel/detail-price
 * @returns {{ code: 0, data: { detail, rooms, meta } }}
 */
export function getHotelDetailPrice(params = {}) {
	const body = buildDetailPriceBody(params)
	if (!body.hotelCode || !body.checkIn || !body.checkOut) {
		return Promise.reject(new Error('请选择入住日期并确认酒店'))
	}

	return request({
		url: HOTEL_DETAIL_PRICE_PATH,
		method: 'POST',
		data: body
	}).then((envelope) => {
		const raw = parseAppApiBody(envelope)
		return {
			code: 0,
			data: mapAppDetailPriceResponse(raw)
		}
	})
}

/** 查价（兼容旧调用方，返回 list + detail） */
export function queryHotelPrice(params = {}) {
	return getHotelDetailPrice(params).then((res) => ({
		code: 0,
		data: {
			list: (res.data && res.data.rooms) || [],
			detail: res.data && res.data.detail,
			meta: res.data && res.data.meta
		}
	}))
}
