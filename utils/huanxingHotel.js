import { normalizeHotelFromPrice } from '@/utils/hotelPrice'

/** 是否可进入订房流程（已停用环星编码校验，有 id 即可） */
export function isHuanxingHotelCode(code = '') {
	return String(code || '').trim().length > 0
}

function parseAuxiliaryJson(raw) {
	if (!raw) return {}
	if (typeof raw === 'object') return raw
	try {
		return JSON.parse(String(raw))
	} catch {
		return {}
	}
}

function inferBed(name = '') {
	const n = String(name).toLowerCase()
	if (n.includes('king')) return '大床'
	if (n.includes('twin') || n.includes('double bed and 1 twin')) return '双床'
	if (n.includes('triple')) return '多床'
	return ''
}

function formatParentRoomName(base = {}) {
	const cn = (base.roomname || '').trim()
	const en = (base.roomnameen || '').trim()
	if (cn && en) return `${cn}.${en}`
	return cn || en || '房型'
}

/** 子房型 / 报价计划 */
function mapPriceDtoToRatePlan(dto = {}, draft = {}) {
	const aux = parseAuxiliaryJson(dto.AuxiliaryJson)
	const inclusion = aux.Inclusion ? String(aux.Inclusion).replace(/,/g, ' · ') : ''
	const benefits = []
	if (aux.RoomPromotion) benefits.push(aux.RoomPromotion)
	if (inclusion) benefits.push(inclusion)

	let cancelPolicy = '查看取消政策'
	if (dto.FreeCancelDateStr) {
		cancelPolicy = `${dto.FreeCancelDateStr} 前可免费取消`
	} else if (Array.isArray(aux.CancelPolicies) && aux.CancelPolicies.length) {
		const first = aux.CancelPolicies[0]
		if (first && first.CancellationCharge === '0') {
			cancelPolicy = `${first.FromDate || ''} 前可免费取消`
		}
	}

	const mealType =
		dto.IsBreakfast || aux.MealType === 'BreakFast' ? '含早' : '无早'

	return {
		ratePlanId: dto.SearchCode || dto.searchCode || '',
		title: dto.SupRoomName || dto.RoomName || '报价房型',
		titleEn: dto.SupRoomNameEn || dto.RoomNameEn || '',
		subtitle: dto.SupCode || '',
		mealType,
		benefits,
		breakfast: mealType,
		cancelPolicy,
		priceInclTax: Number(dto.TotalPriceRMB) || 0,
		currency: 'CNY',
		isBenefit: false,
		searchCode: dto.SearchCode || '',
		supCode: dto.SupCode || '',
		stock: dto.SupRoomStock,
		freeCancelDate: dto.FreeCancelDateStr || '',
		guests: Number(draft.adults) || 1,
		raw: dto
	}
}

/**
 * 将 HotelPriceQuery.Data 转为母房型 + 子报价列表
 * BaseRoomModelList[] = 母房型，HotelPriceDtoList[] = 子房型/价格计划
 */
export function mapHotelPriceQueryToRooms(data = {}, draft = {}) {
	const baseList = data.BaseRoomModelList || data.baseRoomModelList || []
	const rooms = []

	baseList.forEach((base, bi) => {
		const priceList = base.HotelPriceDtoList || base.hotelPriceDtoList || []
		if (!priceList.length) return

		const parentName = formatParentRoomName(base)
		const ratePlans = priceList.map((dto) => mapPriceDtoToRatePlan(dto, draft))
		const prices = ratePlans.map((p) => p.priceInclTax).filter((n) => n > 0)
		const fromPrice = prices.length ? Math.min(...prices) : 0
		const firstChild = priceList[0] || {}
		const childName = firstChild.SupRoomName || firstChild.RoomName || ''

		rooms.push({
			roomTypeId: `hx-base-${base.roomcode != null ? base.roomcode : bi}`,
			baseRoomCode: base.roomcode,
			parentName,
			name: parentName,
			isHuanxingGroup: true,
			area: base.sizemeasurement ? `${base.sizemeasurement}m²` : '',
			guests: Number(draft.adults) || 1,
			bed: inferBed(childName),
			view: '',
			image: '',
			fromPrice,
			ratePlans,
			planCount: ratePlans.length
		})
	})

	return rooms
}

/** 将 HotelListQuerys 数组转为列表页卡片数据 */
export function mapHotelListQuerysToCards(list = []) {
	if (!Array.isArray(list)) return []
	return list.map((item) => {
		const fromPrice = normalizeHotelFromPrice(item.LowestPrice)
		return {
		id: item.Code || item.code || '',
		name: item.Name || item.name || '',
		nameEn: item.NameEn || item.nameEn || '',
		fromPrice,
		priceAvailable: fromPrice != null,
		currency: 'CNY',
		address: item.Address || item.AddressEn || '',
		starLevel: item.StarLevel,
		tel: item.Tel || '',
		sellingPoint: item.SellingPoint || '',
		raw: item
		}
	})
}
