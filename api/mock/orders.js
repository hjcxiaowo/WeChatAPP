/** 订单列表 Mock */

export const ORDER_STATUS_LABEL = {
	pending_payment: '待付款',
	pending_stay: '待出行',
	completed: '已完成',
	refund: '退款中',
	cancelled: '已取消'
}

export const MOCK_ORDERS = [
	{
		id: 'ORD-20260518001',
		status: 'pending_payment',
		hotelName: '上海和平饭店',
		city: '上海',
		checkIn: '2026-05-20',
		checkOut: '2026-05-22',
		nights: 2,
		total: 6888,
		currency: 'CNY',
		createdAt: '2026-05-18 10:20'
	},
	{
		id: 'ORD-20260512002',
		status: 'pending_stay',
		hotelName: '北京王府井文华东方酒店',
		city: '北京',
		checkIn: '2026-05-25',
		checkOut: '2026-05-27',
		nights: 2,
		total: 9200,
		currency: 'CNY',
		createdAt: '2026-05-12 15:08'
	},
	{
		id: 'ORD-20260428003',
		status: 'refund',
		hotelName: '深圳鹏瑞莱佛士酒店',
		city: '深圳',
		checkIn: '2026-05-10',
		checkOut: '2026-05-11',
		nights: 1,
		total: 3280,
		currency: 'CNY',
		createdAt: '2026-04-28 09:30'
	},
	{
		id: 'ORD-20260401004',
		status: 'completed',
		hotelName: '广州四季酒店',
		city: '广州',
		checkIn: '2026-04-05',
		checkOut: '2026-04-07',
		nights: 2,
		total: 4560,
		currency: 'CNY',
		createdAt: '2026-04-01 18:42'
	}
]

export function queryMockOrders({ status = '', page = 1, pageSize = 10 } = {}) {
	let list = [...MOCK_ORDERS]
	if (status) {
		list = list.filter((o) => o.status === status)
	}
	const start = (page - 1) * pageSize
	const slice = list.slice(start, start + pageSize)
	return {
		list: slice,
		total: list.length,
		hasMore: start + pageSize < list.length
	}
}
