import { request } from '@/utils/request'
import {
	buildGetOrderListBody,
	buildGetOrderListParsForm,
	parseGetOrderListResponse
} from '@/utils/huanxingOrder'

/** 环星订单列表 POST /Order/GetOrderList */
export function getOrderList(params = {}) {
	const body = buildGetOrderListBody({
		page: params.page,
		pageIndex: params.pageIndex,
		pageSize: params.pageSize,
		status: params.status,
		Status: params.Status,
		timeRange: params.timeRange,
		sDate: params.sDate,
		eDate: params.eDate,
		orderCode: params.orderCode,
		hotelName: params.hotelName,
		peopleName: params.peopleName
	})

	return request({
		url: '/Order/GetOrderList',
		method: 'POST',
		contentType: 'form',
		formFlat: true,
		data: buildGetOrderListParsForm(body)
	}).then((res) => parseGetOrderListResponse(res))
}
