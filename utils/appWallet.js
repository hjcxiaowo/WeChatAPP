/** 钱包流水与后端 AppUserWalletTransaction 对齐 */

export function mapWalletTransaction(row = {}) {
	const direction = String(row.direction ?? row.Direction ?? '')
		.trim()
		.toLowerCase()
	const amount = Math.abs(Number(row.amount ?? row.Amount) || 0)
	return {
		transactionType: row.transactionType ?? row.TransactionType ?? '',
		typeText: row.typeText ?? row.TypeText ?? '',
		direction: direction === 'in' || direction === 'out' ? direction : '',
		amount,
		availableAfter: Number(row.availableAfter ?? row.AvailableAfter) || 0,
		orderNo: row.orderNo ?? row.OrderNo ?? '',
		remark: row.remark ?? row.Remark ?? '',
		createTime: row.createTime ?? row.CreateTime ?? ''
	}
}

/** 明细行金额：in 为 +，out 为 - */
export function formatWalletAmountLine(item = {}) {
	const n = Number(item.amount) || 0
	const formatted = n.toLocaleString('zh-CN', {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	})
	if (item.direction === 'in') return `+${formatted}`
	if (item.direction === 'out') return `-${formatted}`
	return formatted
}
