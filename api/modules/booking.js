import { request } from '@/utils/request'
import { parseAppApiBody } from '@/utils/appApiResponse'
import {
	BOOKING_COMPARE_PRICE_PATH,
	BOOKING_CONFIRM_ORDER_PATH,
	bookingPreOrderCancelPath,
	bookingPreOrderPath
} from '@/config/appApi'
import {
	buildComparePriceBody,
	buildUpdatePreOrderBody,
	mapConfirmOrderData,
	mapPreOrderData,
	newClientRequestId
} from '@/utils/appBooking'

function ok(data) {
	return { code: 0, message: 'ok', data }
}

/** POST compare-price：建预订单 */
export function comparePrice(body = {}) {
	return request({
		url: BOOKING_COMPARE_PRICE_PATH,
		method: 'POST',
		data: body
	}).then((envelope) => ok(mapPreOrderData(parseAppApiBody(envelope))))
}

/** 从 draft + 选中 plan 建预订单 */
export function comparePriceFromSelection(draft = {}, plan = {}) {
	return comparePrice(
		buildComparePriceBody(draft, plan, {
			clientRequestId: newClientRequestId()
		})
	)
}

/** GET 预订单（支付页刷新/倒计时） */
export function getPreOrder(preOrderId) {
	return request({
		url: bookingPreOrderPath(preOrderId),
		method: 'GET'
	}).then((envelope) => ok(mapPreOrderData(parseAppApiBody(envelope))))
}

/** PUT 预订单：入住人/联系人 */
export function updatePreOrder(preOrderId, draft = {}) {
	return request({
		url: bookingPreOrderPath(preOrderId),
		method: 'PUT',
		data: buildUpdatePreOrderBody(draft)
	}).then((envelope) => {
		const raw = parseAppApiBody(envelope)
		return ok(raw && raw.preOrderId ? mapPreOrderData(raw) : { updated: true })
	})
}

/** POST 取消预订单 */
export function cancelPreOrder(preOrderId, reason = 'user_cancel') {
	return request({
		url: bookingPreOrderCancelPath(preOrderId),
		method: 'POST',
		data: { reason }
	}).then((envelope) => ok(mapPreOrderData(parseAppApiBody(envelope))))
}

/** POST 余额确定下单 */
export function confirmOrder(preOrderId, payChannel = 'balance') {
	return request({
		url: BOOKING_CONFIRM_ORDER_PATH,
		method: 'POST',
		data: {
			preOrderId: String(preOrderId || '').trim(),
			payChannel
		}
	}).then((envelope) => ok(mapConfirmOrderData(parseAppApiBody(envelope))))
}
