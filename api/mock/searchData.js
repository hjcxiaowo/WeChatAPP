/** 搜索建议 Mock（联调后 GET /search/suggestions） */

export const SEARCH_SECTIONS = [
	{
		id: 'hot',
		title: '大家都在搜',
		icon: '🔥',
		expanded: true,
		tags: [
			{ text: '外滩', type: 'keyword', city: '上海' },
			{ text: '陆家嘴', type: 'keyword', city: '上海' },
			{ text: '虹桥机场', type: 'landmark', city: '上海' },
			{ text: '浦东机场', type: 'landmark', city: '上海' },
			{ text: '迪士尼', type: 'landmark', city: '上海' },
			{ text: '南京路', type: 'keyword', city: '上海' }
		]
	},
	{
		id: 'brand',
		title: '热门品牌',
		icon: '👑',
		expanded: true,
		tags: [
			{ text: '费尔蒙', type: 'brand' },
			{ text: '丽思卡尔顿', type: 'brand' },
			{ text: '文华东方', type: 'brand' },
			{ text: '四季', type: 'brand' },
			{ text: '华尔道夫', type: 'brand' },
			{ text: '悦榕庄', type: 'brand' }
		]
	},
	{
		id: 'traffic',
		title: '机场车站',
		icon: '✈',
		expanded: false,
		tags: [
			{ text: '上海浦东国际机场', type: 'landmark', city: '上海' },
			{ text: '上海虹桥国际机场', type: 'landmark', city: '上海' },
			{ text: '上海站', type: 'landmark', city: '上海' },
			{ text: '上海虹桥站', type: 'landmark', city: '上海' }
		]
	},
	{
		id: 'metro',
		title: '地铁站点',
		icon: '🚇',
		expanded: false,
		tags: [
			{ text: '人民广场', type: 'landmark', city: '上海' },
			{ text: '陆家嘴', type: 'landmark', city: '上海' },
			{ text: '南京东路', type: 'landmark', city: '上海' },
			{ text: '静安寺', type: 'landmark', city: '上海' }
		]
	}
]

export function filterSearchSuggestions(keyword = '') {
	const kw = String(keyword).trim().toLowerCase()
	if (!kw) return { sections: SEARCH_SECTIONS, suggestLine: '' }

	const suggestLine = `搜索「${keyword.trim()}」`
	const matchTags = []
	SEARCH_SECTIONS.forEach((sec) => {
		sec.tags.forEach((t) => {
			if (t.text.toLowerCase().includes(kw)) {
				matchTags.push({ ...t, section: sec.title })
			}
		})
	})

	return {
		sections: kw.length >= 2 ? [] : SEARCH_SECTIONS,
		suggestLine,
		matches: matchTags
	}
}
