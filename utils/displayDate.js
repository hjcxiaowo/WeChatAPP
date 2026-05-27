const WEEK_LABELS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

function toDate(dateStr) {
	return new Date(String(dateStr).replace(/-/g, '/'))
}

/** 05月12日 星期二 */
export function formatDateCN(dateStr) {
	if (!dateStr) return ''
	const d = toDate(dateStr)
	const m = String(d.getMonth() + 1).padStart(2, '0')
	const day = String(d.getDate()).padStart(2, '0')
	return `${m}月${day}日 ${WEEK_LABELS[d.getDay()]}`
}

/** 5-12（列表顶栏） */
export function formatDateShort(dateStr) {
	if (!dateStr) return ''
	const d = toDate(dateStr)
	return `${d.getMonth() + 1}-${d.getDate()}`
}

/** 大数字日期展示：12 + 2026年05月 + 星期二 */
export function formatDateHero(dateStr) {
	if (!dateStr) return { day: '', ym: '', week: '' }
	const d = toDate(dateStr)
	const m = String(d.getMonth() + 1).padStart(2, '0')
	const day = String(d.getDate())
	return {
		day,
		ym: `${d.getFullYear()}年${m}月`,
		week: WEEK_LABELS[d.getDay()]
	}
}

export function formatPrice(n, decimals = 2) {
	const num = Number(n)
	if (Number.isNaN(num)) return String(n)
	return num.toLocaleString('zh-CN', {
		minimumFractionDigits: 0,
		maximumFractionDigits: decimals
	})
}
