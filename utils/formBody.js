/**
 * 转为 application/x-www-form-urlencoded
 * 支持 ASP.NET MVC 数组：StimeAndEtime[0]=xxx&StimeAndEtime[1]=yyy
 */
export function toFormBody(data = {}) {
	const parts = []

	Object.keys(data).forEach((key) => {
		const val = data[key]
		if (val === undefined || val === null) {
			return
		}
		if (Array.isArray(val)) {
			val.forEach((item, index) => {
				parts.push(
					`${encodeURIComponent(key)}[${index}]=${encodeURIComponent(String(item))}`
				)
			})
			return
		}
		parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(val))}`)
	})

	return parts.join('&')
}

/** 环星站点 Ajax 常用请求头（Referer 对齐网页） */
export function getHuanxingAjaxHeaders(url = '', options = {}) {
	const base = 'http://www.huanxingtour.com'
	const path = String(url).split('?')[0]
	let referer = `${base}/`
	if (path.includes('/Order/')) {
		referer = `${base}/Order/orderList`
	} else if (path.includes('/Home/')) {
		referer = `${base}/Home/Index`
	} else if (path.includes('HotelListQuerys') || path.includes('/Hotel/List')) {
		const areaId = options.areaId ?? options.area_id ?? ''
		const countryCode = options.countryCode ?? ''
		const topCount = options.topCount ?? 50
		referer = areaId
			? `${base}/Hotel/List?area_id=${encodeURIComponent(areaId)}&countryCode=${encodeURIComponent(countryCode)}&topCount=${topCount}`
			: `${base}/Hotel/List`
	} else if (path.includes('/Hotel/')) {
		const code = options.hotelCode || options.hotelcode || ''
		referer = code
			? `${base}/Hotel/Detail?hotelCode=${encodeURIComponent(code)}`
			: `${base}/Hotel/Detail`
	}
	return {
		'X-Requested-With': 'XMLHttpRequest',
		Accept: '*/*',
		Origin: base,
		Referer: referer
	}
}
