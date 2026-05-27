import { appOrderApi } from '@/api'

function sleep(ms) {
	return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * 轮询正式订单直至 confirmed 或失败
 * @returns {Promise<object|null>} confirmed 订单；超时仍为 pending_confirm 则返回 null
 */
export async function pollOrderUntilConfirmed(orderId, options = {}) {
	const maxAttempts = options.maxAttempts ?? 10
	const intervalMs = options.intervalMs ?? 1000
	const id = String(orderId || '').trim()
	if (!id) {
		throw new Error('订单号无效')
	}

	for (let i = 0; i < maxAttempts; i++) {
		const res = await appOrderApi.getOrder(id)
		const order = (res && res.data) || {}
		const status = order.status || ''

		if (status === 'confirmed') {
			return order
		}
		if (status === 'cancelled') {
			throw new Error(order.statusText || '订单已取消')
		}

		if (i < maxAttempts - 1) {
			await sleep(intervalMs)
		}
	}

	return null
}
