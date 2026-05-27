/** 寰星官网静态资源（/static/HuanXing/png 提取并压缩） */
const B = '/static/brand/'

export const BRAND_ASSETS = {
	logo: `${B}9.png`,
	bannerHero: `${B}banner-hero.jpg`,
	titleDest: `${B}titleBar1.png`,
	titleHot: `${B}titleBar2.png`,
	sectionHotBg: `${B}section-hot-bg.jpg`,
	cardLabelBg: `${B}38.png`
}

/** 首页 · 热门目的地（对齐官网布局） */
export const HOME_DESTINATIONS = [
	{
		id: 'id',
		name: '印尼',
		countryCode: 'ID',
		image: `${B}dest-indonesia.jpg`,
		large: true
	},
	{
		id: 'th',
		name: '泰国',
		countryCode: 'TH',
		image: `${B}dest-thailand.jpg`,
		large: false
	},
	{
		id: 'my',
		name: '马来西亚',
		countryCode: 'MY',
		image: `${B}dest-malaysia.jpg`,
		large: false
	}
]

/** 首页 · 本月热销展示图 */
export const HOME_HOT_SPOTS = [
	{
		id: 'hot-th',
		name: '泰国',
		countryCode: 'TH',
		image: `${B}hot-thailand.jpg`,
		span: 'half'
	},
	{
		id: 'hot-my',
		name: '马来西亚',
		countryCode: 'MY',
		image: `${B}hot-malaysia.jpg`,
		span: 'half'
	},
	{
		id: 'hot-id',
		name: '印尼',
		countryCode: 'ID',
		image: `${B}hot-indonesia.jpg`,
		span: 'full'
	}
]

export const HOME_VALUE_TAGS = ['高品质', '超划算', '好舒适']

/** 首页 · 精选酒店（点击直达列表查询） */
export const HOME_RECOMMENDED_HOTELS = [
	{
		id: 'h1',
		name: '上海和平饭店',
		city: '上海',
		countryCode: 'CN',
		fromPrice: 2800,
		currency: 'CNY'
	},
	{
		id: 'h2',
		name: '上海浦东文华东方酒店',
		city: '上海',
		countryCode: 'CN',
		fromPrice: 2300,
		currency: 'CNY'
	},
	{
		id: 'h3',
		name: '上海浦东丽思卡尔顿酒店',
		city: '上海',
		countryCode: 'CN',
		fromPrice: 3698,
		currency: 'CNY'
	},
	{
		id: 'h4',
		name: '曼谷文华东方酒店',
		city: '曼谷',
		countryCode: 'TH',
		fromPrice: 3200,
		currency: 'CNY'
	}
]
