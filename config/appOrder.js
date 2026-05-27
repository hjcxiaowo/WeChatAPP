/** 新 C 端订单状态与列表 Tab（联调文档 v1.0） */

/** 对外 status 枚举（与后端 AppOrder / AppPreOrder 一致，一期 4 个主态） */
export const APP_ORDER_STATUSES = [
	'pending_pay',
	'pending_confirm',
	'confirmed',
	'cancelled'
]

export const APP_ORDER_STATUS_LABEL = {
	pending_pay: '待支付',
	pending_confirm: '预订处理中',
	confirmed: '预订成功',
	cancelled: '已取消',
	refunded: '退款中',
	paying: '支付中',
	pay_failed: '支付失败'
}

/**
 * 列表/详情展示文案：以 status 为准，不直接沿用后端「待出行」等旧文案
 * @param {string} status
 * @param {string} [statusText] 后端 StatusText，仅 status 未知时兜底
 */
export function resolveAppOrderStatusLabel(status = '', statusText = '') {
	const key = String(status || '').trim()
	if (key && APP_ORDER_STATUS_LABEL[key]) {
		return APP_ORDER_STATUS_LABEL[key]
	}
	const t = String(statusText || '').trim()
	if (/待出行|待入住/.test(t)) {
		return APP_ORDER_STATUS_LABEL.confirmed
	}
	return t || key || '—'
}

export const ORDER_LIST_TABS = [
	{ key: '', label: '全部', status: '', listScene: '' },
	{ key: 'pending_pay', label: '待付款', status: 'pending_pay', listScene: '' },
	{
		key: 'pending_confirm',
		label: '处理中',
		status: 'pending_confirm',
		listScene: ''
	},
	{
		key: 'completed',
		label: '已完成',
		status: 'confirmed',
		listScene: 'completed'
	},
	{ key: 'cancelled', label: '已取消', status: 'cancelled', listScene: '' }
	/** 一期 refundCount 恒为 0，退款 Tab 二期再开 */
	// { key: 'refund', label: '退款', status: 'refunded', listScene: '' }
]
