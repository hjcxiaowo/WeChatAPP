/** 小程序 Tab status → 环星接口 Status 字段 */
export const ORDER_TAB_STATUS_MAP = {
	'': '',
	pending_payment: '待付款',
	pending_stay: '待出行',
	refund: '退款',
	completed: '已完成'
}

/** 寰星网页订单列表默认区间（抓包值，与站点一致） */
export const ORDER_WEB_SDATE = '2020-05-01'
export const ORDER_WEB_EDATE = '2026-06-01'

/** 订单时间范围筛选 */
export const ORDER_TIME_RANGES = [
	{ key: 'web', label: '全部', useWebRange: true },
	{ key: '3m', label: '3个月内', months: 3 },
	{ key: '6m', label: '6个月内', months: 6 },
	{ key: '12m', label: '12个月内', months: 12 },
	{ key: '3y', label: '3年内', years: 3 }
]

/** 默认与网页一致 */
export const ORDER_DEFAULT_TIME_RANGE = 'web'

/** 环星订单日期：与网页抓包一致，仅 yyyy-MM-dd */
export const HUANXING_DATE_MODE = 'date'

export function mapAppStatusToApi(appStatus) {
	return ORDER_TAB_STATUS_MAP[appStatus] != null
		? ORDER_TAB_STATUS_MAP[appStatus]
		: appStatus || ''
}

/** 环星 OrderStatus 数字 → 文案（按站点返回归纳，可再调） */
export const ORDER_STATUS_NUM_LABEL = {
	1: '待确认',
	2: '待付款',
	3: '已确认',
	4: '已完成',
	5: '已取消'
}

/** 小程序 Tab → 接口 Status 数字（空字符串表示不过滤） */
export const ORDER_TAB_STATUS_NUM = {
	'': '',
	pending_payment: 2,
	pending_stay: 3,
	refund: 5,
	completed: 4
}

export function mapAppStatusToApiNum(appStatus) {
	const v = ORDER_TAB_STATUS_NUM[appStatus]
	return v === '' || v === undefined ? '' : v
}
