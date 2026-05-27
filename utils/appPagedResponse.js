/** 统一解析 App 分页体：{ items, hasMore, page, total } 或纯数组 */

export function normalizePagedItems(raw) {
	if (Array.isArray(raw)) {
		return raw
	}
	if (!raw || typeof raw !== 'object') {
		return []
	}
	const items = raw.items ?? raw.Items ?? raw.list ?? raw.List
	if (Array.isArray(items)) {
		return items
	}
	return []
}

export function isPaginatedEnvelope(raw) {
	if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
		return false
	}
	const items = raw.items ?? raw.Items ?? raw.list ?? raw.List
	if (!Array.isArray(items)) {
		return false
	}
	return (
		raw.hasMore != null ||
		raw.HasMore != null ||
		raw.page != null ||
		raw.Page != null ||
		raw.total != null ||
		raw.Total != null
	)
}

export function resolveAppPagedItems(raw, cacheKey, page, pageSize, cacheMap) {
	if (isPaginatedEnvelope(raw)) {
		if (cacheMap && cacheKey) {
			cacheMap.delete(cacheKey)
		}
		const items = normalizePagedItems(raw)
		return {
			items,
			hasMore: !!(raw.hasMore ?? raw.HasMore),
			page: Number(raw.page ?? raw.Page) || page,
			total: Number(raw.total ?? raw.Total) || 0,
			serverPaged: true
		}
	}

	const list = normalizePagedItems(raw)
	if (page <= 1 && cacheMap && cacheKey) {
		cacheMap.set(cacheKey, list)
	}
	const full = (cacheMap && cacheKey && cacheMap.get(cacheKey)) || list
	const start = (page - 1) * pageSize
	const items = full.slice(start, start + pageSize)
	return {
		items,
		hasMore: start + pageSize < full.length,
		page,
		total: full.length,
		serverPaged: false
	}
}
