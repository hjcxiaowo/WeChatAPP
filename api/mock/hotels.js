/** Mock 酒店库（阶段 2：支持城市/星级/价格/关键词/分页） */

import { PLACEHOLDER_COVER } from '@/config/assets'

export const MOCK_HOTELS = [
	{
		id: 'h1',
		city: '上海',
		name: '上海和平饭店',
		nameEn: 'Fairmont Peace Hotel Shanghai',
		brand: 'Fairmont',
		brandLogo: '',
		cover: PLACEHOLDER_COVER,
		fromPrice: 2800,
		currency: 'CNY',
		star: 5,
		hasVideo: true,
		roomTag: '联通房',
		tags: ['住3付2', '8折优惠', '85折优惠', '房型升级', '连住半价优惠'],
		overlayTags: ['豪华/专车接送', '住3付2', '8折优惠', '联通房']
	},
	{
		id: 'h2',
		city: '上海',
		name: '上海浦东文华东方酒店',
		nameEn: 'Mandarin Oriental Pudong Shanghai',
		brand: 'Mandarin Oriental',
		brandLogo: '',
		cover: PLACEHOLDER_COVER,
		fromPrice: 2300,
		currency: 'CNY',
		star: 5,
		hasVideo: true,
		tags: ['住4付3', '87折', '联通房'],
		overlayTags: ['豪华/专车接送', '住4付3', '87折', '联通房']
	},
	{
		id: 'h3',
		city: '上海',
		name: '上海浦东丽思卡尔顿酒店',
		nameEn: 'The Ritz-Carlton Shanghai, Pudong',
		brand: 'Ritz-Carlton',
		brandLogo: '',
		cover: PLACEHOLDER_COVER,
		fromPrice: 3698,
		currency: 'CNY',
		star: 5,
		hasVideo: false,
		roomTag: '联通房',
		tags: ['联通房'],
		overlayTags: ['联通房']
	},
	{
		id: 'h4',
		city: '上海',
		name: '上海建业里嘉佩乐酒店',
		nameEn: 'Capella Shanghai',
		cover: PLACEHOLDER_COVER,
		fromPrice: 4800,
		currency: 'CNY',
		star: 5,
		tags: ['石库门', '管家服务']
	},
	{
		id: 'h5',
		city: '北京',
		name: '北京王府井文华东方酒店',
		nameEn: 'Mandarin Oriental Wangfujing',
		cover: PLACEHOLDER_COVER,
		fromPrice: 3500,
		currency: 'CNY',
		star: 5,
		tags: ['故宫景观', '米其林']
	},
	{
		id: 'h6',
		city: '北京',
		name: '北京四季酒店',
		nameEn: 'Four Seasons Hotel Beijing',
		cover: PLACEHOLDER_COVER,
		fromPrice: 2200,
		currency: 'CNY',
		star: 5,
		tags: ['商务', '亲子']
	},
	{
		id: 'h7',
		city: '三亚',
		name: '三亚亚特兰蒂斯酒店',
		nameEn: 'Atlantis Sanya',
		cover: PLACEHOLDER_COVER,
		fromPrice: 1980,
		currency: 'CNY',
		star: 5,
		tags: ['水世界', '海景']
	},
	{
		id: 'h8',
		city: '杭州',
		name: '杭州西子湖四季酒店',
		nameEn: 'Four Seasons Hangzhou',
		cover: PLACEHOLDER_COVER,
		fromPrice: 4200,
		currency: 'CNY',
		star: 5,
		tags: ['湖景', '园林']
	},
	{
		id: 'h9',
		city: '上海',
		name: '上海外滩悦榕庄',
		nameEn: 'Banyan Tree Shanghai',
		cover: PLACEHOLDER_COVER,
		fromPrice: 2100,
		currency: 'CNY',
		star: 4,
		tags: ['SPA', '江景']
	},
	{
		id: 'h10',
		city: '广州',
		name: '广州四季酒店',
		nameEn: 'Four Seasons Guangzhou',
		cover: PLACEHOLDER_COVER,
		fromPrice: 1800,
		currency: 'CNY',
		star: 4,
		tags: ['塔景', '含早']
	}
]

function parsePriceRange(value) {
	if (!value || typeof value !== 'string') return null
	const [min, max] = value.split('-')
	return {
		min: min ? Number(min) : 0,
		max: max && max !== '' ? Number(max) : Infinity
	}
}

export function queryMockHotels(params = {}) {
	const {
		city = '',
		keyword = '',
		star = '',
		priceRange = '',
		page = 1,
		pageSize = 10
	} = params

	let list = [...MOCK_HOTELS]

	if (city) {
		list = list.filter((h) => h.city === city)
	}
	if (keyword) {
		const kw = String(keyword).trim().toLowerCase()
		list = list.filter(
			(h) =>
				h.name.toLowerCase().includes(kw) ||
				(h.nameEn && h.nameEn.toLowerCase().includes(kw))
		)
	}
	if (star) {
		const s = Number(star)
		list = list.filter((h) => h.star === s)
	}
	const range = parsePriceRange(priceRange)
	if (range) {
		list = list.filter((h) => h.fromPrice >= range.min && h.fromPrice <= range.max)
	}

	const total = list.length
	const p = Math.max(1, Number(page) || 1)
	const ps = Math.max(1, Number(pageSize) || 10)
	const start = (p - 1) * ps
	const pageList = list.slice(start, start + ps)

	return {
		list: pageList,
		total,
		page: p,
		pageSize: ps,
		hasMore: start + ps < total
	}
}

export function getMockRecommended(city = '上海', limit = 5) {
	return queryMockHotels({ city, page: 1, pageSize: limit }).list
}
