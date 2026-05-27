import { decodeQueryParam } from '@/utils/query'

/** 从 onLoad(query) 安全读取并解码单个参数 */
export function pickQueryParam(query, key, fallback = '') {
	if (!query || query[key] == null || query[key] === '') {
		return fallback
	}
	return decodeQueryParam(query[key])
}

/** 批量读取 query 参数（均已 decode） */
export function pickQueryParams(query, keys = []) {
	const out = {}
	keys.forEach((key) => {
		out[key] = pickQueryParam(query, key, '')
	})
	return out
}
