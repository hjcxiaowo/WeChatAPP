import { mapAppStatusToApi } from '@/config/huanxingOrder'
import { normalizeHuanxingOrderRow } from '@/utils/huanxingOrder'

const MOCK_HX_ORDERS = [
	{
		OrderCode: 'HX20260518001',
		HotelName: '上海和平饭店',
		CityName: '上海',
		CheckInDate: '2026-05-20',
		CheckOutDate: '2026-05-22',
		Nights: 2,
		TotalAmount: 6888,
		Currency: 'CNY',
		Status: '待付款',
		peopleName: 'ZHANG/SAN'
	},
	{
		OrderCode: 'HX20260512002',
		HotelName: '北京王府井文华东方酒店',
		CityName: '北京',
		CheckInDate: '2026-05-25',
		CheckOutDate: '2026-05-27',
		Nights: 2,
		TotalAmount: 9200,
		Currency: 'CNY',
		Status: '待出行',
		peopleName: 'LI/SI'
	},
	{
		OrderCode: 'HX20260428003',
		HotelName: '深圳鹏瑞莱佛士酒店',
		CityName: '深圳',
		CheckInDate: '2026-05-10',
		CheckOutDate: '2026-05-11',
		Nights: 1,
		TotalAmount: 3280,
		Currency: 'CNY',
		Status: '退款',
		peopleName: 'WANG/WU'
	}
]

export function queryMockHuanxingOrders(body = {}) {
	const statusApi = body.Status || ''
	let list = MOCK_HX_ORDERS.map(normalizeHuanxingOrderRow)
	if (statusApi) {
		list = list.filter((o) => o.statusText === statusApi || o.status === statusApi)
	}
	const sDate = body.SDate ? String(body.SDate).slice(0, 10) : ''
	const eDate = body.EDate ? String(body.EDate).slice(0, 10) : ''
	if (sDate && eDate) {
		list = list.filter((o) => {
			const inDate = (o.checkIn || '').slice(0, 10)
			return inDate >= sDate && inDate <= eDate
		})
	}
	const pageIndex = Number(body.PageIndex) || 1
	const pageSize = Number(body.PageSize) || 20
	const start = (pageIndex - 1) * pageSize
	const slice = list.slice(start, start + pageSize)
	const pageCount = Math.max(1, Math.ceil(list.length / pageSize))
	return {
		Code: 0,
		Msg: '查询成功',
		Data: {
			PageIndex: pageIndex,
			PageSize: pageSize,
			TotalCount: list.length,
			PageCount: pageCount,
			Data: slice.map((o) => o.raw)
		}
	}
}

export { mapAppStatusToApi }
