import { request } from '@/utils/request'
import { parseAppApiBody } from '@/utils/appApiResponse'
import { WALLET_TRANSACTIONS_PATH } from '@/config/appApi'
import { mapWalletTransaction } from '@/utils/appWallet'
import { resolveAppPagedItems } from '@/utils/appPagedResponse'

function ok(data) {
	return { code: 0, message: 'ok', data }
}

/** GET 钱包流水明细 */
export function getTransactions(params = {}) {
	const page = Math.max(1, Number(params.page) || 1)
	const pageSize = Math.min(50, Math.max(1, Number(params.pageSize) || 20))
	const query = [`page=${page}`, `pageSize=${pageSize}`]
	const type = String(params.transactionType || '').trim()
	if (type) {
		query.push(`transactionType=${encodeURIComponent(type)}`)
	}

	return request({
		url: `${WALLET_TRANSACTIONS_PATH}?${query.join('&')}`,
		method: 'GET'
	}).then((envelope) => {
		const raw = parseAppApiBody(envelope)
		const paged = resolveAppPagedItems(raw, '', page, pageSize)
		return ok({
			list: paged.items.map((item) => mapWalletTransaction(item)),
			page: paged.page,
			pageSize,
			total: paged.total,
			hasMore: paged.hasMore
		})
	})
}
