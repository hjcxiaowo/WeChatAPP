/** 微信 region 选择器返回值 → 订房用的城市名（与 Mock 数据 city 字段对齐） */
export function normalizeRegionCity(region) {
	if (!Array.isArray(region) || !region.length) return ''

	const province = String(region[0] || '').trim()
	const city = String(region[1] || '').trim()

	const municipalities = ['北京市', '上海市', '天津市', '重庆市']
	if (municipalities.includes(province) || municipalities.includes(city)) {
		return (city || province).replace(/市$/, '')
	}

	if (city) {
		return city
			.replace(/市$/, '')
			.replace(/特别行政区$/, '')
			.replace(/自治州$/, '')
			.replace(/地区$/, '')
	}

	return province.replace(/省$/, '').replace(/自治区$/, '').replace(/市$/, '')
}

/** 已选城市 → region 组件 value（尽量匹配微信内置数据） */
export function cityToRegionValue(cityName) {
	const c = String(cityName || '').trim()
	if (!c) return []

	const direct = ['北京', '上海', '天津', '重庆', '香港', '澳门']
	if (direct.includes(c)) {
		if (c === '香港' || c === '澳门') {
			return [`${c}特别行政区`, `${c}特别行政区`, '']
		}
		return [`${c}市`, `${c}市`, '']
	}

	return ['', `${c}市`, '']
}
