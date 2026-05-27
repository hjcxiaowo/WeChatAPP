/** 解码路由 query（避免列表顶栏出现 %E4%B8%8A%E6%B5%B7） */
export function decodeQueryParam(val) {
	if (val == null || val === '') return ''
	const s = String(val)
	try {
		return decodeURIComponent(s.replace(/\+/g, ' '))
	} catch {
		return s
	}
}
