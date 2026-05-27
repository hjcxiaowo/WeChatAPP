import { request } from '@/utils/request'
import { parseAppApiBody } from '@/utils/appApiResponse'
import { resolveAppPagedItems } from '@/utils/appPagedResponse'
import { HOTEL_SEARCH_SUGGEST_PATH } from '@/config/appApi'

/** 联想列表每页条数（与后端 pageSize 对齐） */
export const SEARCH_SUGGEST_PAGE_SIZE = 15

/** 后端：关键词不足 2 字不查库 */
export const SEARCH_SUGGEST_MIN_LEN = 2

const legacyListCache = new Map()

function emptyResult(keyword = '', page = 1) {
	return {
		code: 0,
		data: {
			matches: [],
			hotels: [],
			countries: [],
			sections: [],
			suggestLine: keyword ? `搜索「${keyword}」` : '',
			page,
			pageSize: SEARCH_SUGGEST_PAGE_SIZE,
			hasMore: false,
			total: 0
		}
	}
}

function mapItemsToGroups(list, keyword = '') {
	const countryMatches = []
	const hotelMatches = []

	list.forEach((item) => {
		if (!item || typeof item !== 'object') {
			return
		}
		const type = String(item.type || item.Type || '').toLowerCase()
		const title = String(item.title || item.Title || '').trim()
		const sub = String(item.subTitle || item.SubTitle || '').trim()

		if (type === 'destination') {
			const city = String(item.cityName || item.CityName || title).trim()
			const rawAreaId = item.areaId ?? item.AreaId
			countryMatches.push({
				text: title || city,
				sub,
				type: 'area',
				city: city || title,
				areaId:
					rawAreaId != null && rawAreaId !== ''
						? String(rawAreaId)
						: '',
				countryCode: String(item.countryCode || item.CountryCode || '')
			})
			return
		}

		if (type === 'hotel') {
			const hotelCode = String(item.hotelCode || item.HotelCode || '').trim()
			const rawId = item.hotelId ?? item.HotelId
			const hotelId =
				rawId != null && rawId !== ''
					? String(rawId).trim()
					: hotelCode
			const code = hotelCode || hotelId
			if (!code && !title) {
				return
			}
			const cityName = item.cityName ?? item.CityName
			const city =
				cityName != null && String(cityName).trim()
					? String(cityName).trim()
					: ''
			hotelMatches.push({
				text: title || code,
				sub,
				code,
				hotelId,
				hotelCode: hotelCode || code,
				type: 'hotel',
				city
			})
		}
	})

	return {
		countryMatches,
		hotelMatches,
		matches: [...countryMatches, ...hotelMatches],
		suggestLine: keyword ? `搜索「${keyword}」` : ''
	}
}

/** 是否满足后端联想查询条件 */
export function canFetchSearchSuggest(params = {}) {
	const keyword = String(params.keyword || params.keyName || '').trim()
	const type = String(params.type || params.scope || '').trim().toLowerCase()
	const cityName = String(params.cityName || params.city || '').trim()

	if (keyword.length < SEARCH_SUGGEST_MIN_LEN) {
		return false
	}
	if (type === 'hotel' && !cityName) {
		return false
	}
	return true
}

function buildSuggestQuery(params = {}) {
	const keyword = String(params.keyword || params.keyName || '').trim()
	const page = Math.max(1, Number(params.page) || 1)
	const pageSize = Math.max(
		1,
		Number(params.pageSize) || SEARCH_SUGGEST_PAGE_SIZE
	)
	const type = String(params.type || params.scope || '').trim().toLowerCase()
	// destination：只搜城市名，不传 cityName
	const cityName =
		type === 'hotel'
			? String(params.cityName || params.city || '').trim()
			: ''
	const parts = [
		`keyword=${encodeURIComponent(keyword)}`,
		`page=${page}`,
		`pageSize=${pageSize}`
	]
	if (type) {
		parts.push(`type=${encodeURIComponent(type)}`)
	}
	if (cityName) {
		parts.push(`cityName=${encodeURIComponent(cityName)}`)
	}
	const cacheKey = `${keyword}|${cityName}|${type}`
	return { keyword, page, pageSize, cityName, type, cacheKey, qs: parts.join('&') }
}

/**
 * 酒店搜索联想（分页）
 * GET /api/app/hotel/search-suggest?keyword=&page=&pageSize=
 */
export function getSearchSuggestions(params = {}) {
	const page = Math.max(1, Number(params.page) || 1)
	if (!canFetchSearchSuggest(params)) {
		const kw = String(params.keyword || '').trim()
		return Promise.resolve(emptyResult(kw, page))
	}

	const { keyword, pageSize, qs, cacheKey, type } = buildSuggestQuery(params)

	return request({
		url: `${HOTEL_SEARCH_SUGGEST_PATH}?${qs}`,
		method: 'GET'
	}).then((envelope) => {
		const raw = Array.isArray(envelope) ? envelope : parseAppApiBody(envelope)
		const paged = resolveAppPagedItems(
			raw,
			cacheKey,
			page,
			pageSize,
			legacyListCache
		)
		let items = paged.items
		if (type === 'destination') {
			items = items.filter(
				(it) => String(it.type || it.Type || '').toLowerCase() === 'destination'
			)
		} else if (type === 'hotel') {
			items = items.filter(
				(it) => String(it.type || it.Type || '').toLowerCase() === 'hotel'
			)
		}
		const groups = mapItemsToGroups(items, keyword)

		return {
			code: 0,
			data: {
				matches: groups.matches,
				hotels: groups.hotelMatches,
				countries: groups.countryMatches,
				sections: [],
				suggestLine: groups.suggestLine,
				page: paged.page,
				pageSize,
				hasMore: paged.hasMore,
				total: paged.total,
				serverPaged: paged.serverPaged
			}
		}
	})
}

/** 清除联想缓存（换词时可选调用） */
export function clearSearchSuggestCache(keyword = '') {
	if (keyword) {
		legacyListCache.delete(String(keyword).trim())
	} else {
		legacyListCache.clear()
	}
}
