import {
	HUANXING_DATE_MODE,
	ORDER_TIME_RANGES,
	ORDER_WEB_EDATE,
	ORDER_WEB_SDATE,
	ORDER_STATUS_NUM_LABEL,
	mapAppStatusToApi,
	mapAppStatusToApiNum
} from '@/config/huanxingOrder'

function pad2(n) {
	return String(n).padStart(2, '0')
}

/** 格式化为 yyyy-MM-dd */
export function formatHuanxingDate(date) {
	const d = date instanceof Date ? date : new Date(date)
	return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

/** 格式化为 yyyy-MM-dd HH:mm:ss */
export function formatHuanxingDateTime(date, endOfDay = false) {
	const base = formatHuanxingDate(date)
	return endOfDay ? `${base} 23:59:59` : `${base} 00:00:00`
}

/** 接口只用日期，去掉时分秒 */
export function formatHuanxingDateForApi(date) {
	if (HUANXING_DATE_MODE === 'datetime') {
		return formatHuanxingDateTime(date, false)
	}
	return formatHuanxingDate(date)
}

export function toDateOnlyString(value) {
	if (!value) return ''
	const s = String(value).trim()
	if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
		return s.slice(0, 10)
	}
	return formatHuanxingDate(value)
}

/** 根据筛选 key 计算起止日期 */
export function getOrderDateRangeByKey(rangeKey) {
	const item =
		ORDER_TIME_RANGES.find((r) => r.key === rangeKey) ||
		ORDER_TIME_RANGES.find((r) => r.key === 'web')

	if (item && item.useWebRange) {
		return {
			sDate: ORDER_WEB_SDATE,
			eDate: ORDER_WEB_EDATE
		}
	}

	const end = new Date()
	const start = new Date()

	if (item && item.months) {
		start.setMonth(start.getMonth() - item.months)
	} else if (item && item.years) {
		start.setFullYear(start.getFullYear() - item.years)
	} else {
		return {
			sDate: ORDER_WEB_SDATE,
			eDate: ORDER_WEB_EDATE
		}
	}

	return {
		sDate: formatHuanxingDateForApi(start),
		eDate: formatHuanxingDateForApi(end)
	}
}

export function buildGetOrderListBody(params = {}) {
	const range =
		params.timeRange != null
			? getOrderDateRangeByKey(params.timeRange)
			: {
					sDate: toDateOnlyString(params.sDate || params.SDate) || formatHuanxingDateForApi(new Date()),
					eDate: toDateOnlyString(params.eDate || params.EDate) || formatHuanxingDateForApi(new Date())
			  }

	const sDate = toDateOnlyString(range.sDate)
	const eDate = toDateOnlyString(range.eDate)
	const pageIndex = Number(params.pageIndex || params.page || 1)
	const pageSize = Number(params.pageSize || 20)
	const status =
		params.Status != null && params.Status !== ''
			? params.Status
			: mapAppStatusToApiNum(params.status || '')

	const body = {
		StimeAndEtime: [sDate, eDate],
		PageIndex: pageIndex,
		PageSize: pageSize,
		TotalNumber: Number(params.totalNumber || 0),
		Status: status,
		OrderCode: params.orderCode || params.OrderCode || '',
		HotelName: params.hotelName || params.HotelName || '',
		peopleName: params.peopleName || '',
		SDate: sDate,
		EDate: eDate
	}
	return body
}

/** 解析网页 $.post 的 parsStr 字段 */
export function parseParsStrOrderBody(parsStr) {
	if (!parsStr) return {}
	try {
		return typeof parsStr === 'string' ? JSON.parse(parsStr) : parsStr
	} catch {
		return {}
	}
}

/**
 * 环星订单列表真实提交体：parsStr=JSON.stringify(queryModel)
 * 见站点 /Order/orderList 内 $.post("/Order/GetOrderList", { parsStr: ... })
 */
export function buildGetOrderListParsForm(body = {}) {
	const model = { ...body }
	if (Array.isArray(model.StimeAndEtime)) {
		model.SDate = model.SDate || model.StimeAndEtime[0]
		model.EDate = model.EDate || model.StimeAndEtime[1]
	}
	return {
		parsStr: JSON.stringify(model)
	}
}

function orderStatusNumToAppKey(num) {
	const n = Number(num)
	if (n === 2) return 'pending_payment'
	if (n === 3) return 'pending_stay'
	if (n === 5) return 'refund'
	if (n === 4) return 'completed'
	return 'unknown'
}

function inferAppStatus(statusText = '', statusNum) {
	if (statusNum != null && statusNum !== '' && !Number.isNaN(Number(statusNum))) {
		return orderStatusNumToAppKey(statusNum)
	}
	const s = String(statusText)
	if (/待付|未付/.test(s)) return 'pending_payment'
	if (/退款|取消/.test(s)) return 'refund'
	if (/待出行|已确认|待入住/.test(s)) return 'pending_stay'
	if (/完成|已离店/.test(s)) return 'completed'
	return 'unknown'
}

function pickDatePart(str) {
	if (!str) return ''
	const s = String(str)
	if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10)
	return s
}

export function normalizeHuanxingOrderRow(row = {}) {
	const statusNum = row.OrderStatus != null ? row.OrderStatus : row.orderStatus
	const statusText =
		(statusNum != null && ORDER_STATUS_NUM_LABEL[statusNum]) ||
		row.StatusName ||
		row.StatusText ||
		row.Status ||
		row.status ||
		''
	const orderCode = row.OrderCode || row.orderCode || row.Id || row.id || ''
	const createTime = row.CreateTimeStr || row.createTimeStr || ''
	const freeCancel = row.FreecancelDateStr || row.FreecancelDateStr || ''

	return {
		id: orderCode,
		orderCode,
		hotelName: row.HotelName || row.hotelName || row.HotelCnName || '',
		roomName: row.SupRoomName || row.RoomName || row.roomName || '',
		city: row.CityName || row.City || row.city || '',
		checkIn: pickDatePart(row.CheckInDate || row.CheckIn || createTime),
		checkOut: pickDatePart(row.CheckOutDate || row.CheckOut || freeCancel),
		createTime,
		nights: row.Nights || row.nights || row.DayCount || 0,
		total: row.TotalPrice ?? row.TotalAmount ?? row.Amount ?? row.total ?? 0,
		currency: row.Currency || row.currency || 'CNY',
		peopleName: row.peopleName || row.PeopleName || row.GuestName || '',
		status: inferAppStatus(statusText, statusNum),
		statusText: String(statusText || statusNum),
		raw: row
	}
}

export function parseGetOrderListResponse(res) {
	const root = res && typeof res === 'object' ? res : {}

	if (typeof root.Code === 'number' && root.Code !== 0) {
		throw new Error(root.Msg || root.msg || '订单加载失败')
	}

	const payload = root.Data != null ? root.Data : root.data != null ? root.data : root

	let rows = []
	let total = 0
	let pageSize = 20
	let pageIndex = 1
	let pageCount = 1

	if (Array.isArray(payload)) {
		rows = payload
		total = rows.length
	} else if (payload && typeof payload === 'object') {
		pageIndex = Number(payload.PageIndex || payload.pageIndex || 1) || 1
		pageSize = Number(payload.PageSize || payload.pageSize || 20) || 20
		pageCount = Number(payload.PageCount || payload.pageCount || 1) || 1
		total =
			payload.TotalCount ??
			payload.TotalNumber ??
			payload.totalCount ??
			payload.totalNumber ??
			payload.Total ??
			0

		rows =
			(Array.isArray(payload.Data) && payload.Data) ||
			payload.List ||
			payload.list ||
			payload.Rows ||
			payload.rows ||
			payload.Items ||
			payload.items ||
			payload.OrderList ||
			[]
	}

	const list = (Array.isArray(rows) ? rows : []).map(normalizeHuanxingOrderRow)
	const totalNum = Number(total) || list.length

	return {
		code: 0,
		message: root.Msg || root.msg || 'ok',
		data: {
			list,
			total: totalNum,
			pageIndex,
			pageSize,
			pageCount,
			hasMore: pageIndex < pageCount
		}
	}
}
