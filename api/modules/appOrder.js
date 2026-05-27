import { request } from '@/utils/request'
import { parseAppApiBody } from '@/utils/appApiResponse'
import { APP_ORDER_LIST_PATH, appOrderPath } from '@/config/appApi'
import { mapAppOrderData } from '@/utils/appBooking'
import { resolveAppPagedItems } from '@/utils/appPagedResponse'

function ok(data) {
	return { code: 0, message: 'ok', data }
}

/** GET 正式订单详情（轮询） */
export function getOrder(orderId) {
	return request({
		url: appOrderPath(orderId),
		method: 'GET'
	}).then((envelope) => ok(mapAppOrderData(parseAppApiBody(envelope))))
}

/** GET 订单列表 */
export function getOrderList(params = {}) {
	const query = []
	if (params.status) query.push(`status=${encodeURIComponent(params.status)}`)
	if (params.listScene) {
		query.push(`listScene=${encodeURIComponent(params.listScene)}`)
	}
	/** 一期后端未实现 timeRange，勿传；时间范围仅前端 range-tip 展示 */
	query.push(`page=${Math.max(1, Number(params.page) || 1)}`)
	query.push(`pageSize=${Math.max(1, Number(params.pageSize) || 10)}`)
	const qs = query.length ? `?${query.join('&')}` : ''

	return request({
		url: `${APP_ORDER_LIST_PATH}${qs}`,
		method: 'GET'
	}).then((envelope) => {
		const raw = parseAppApiBody(envelope)
		const page = resolveAppPagedItems(raw, (item) => mapAppOrderData(item))
		return ok({
			list: page.items,
			page: page.page,
			pageSize: page.pageSize,
			total: page.total,
			hasMore: page.hasMore
		})
	})
}
