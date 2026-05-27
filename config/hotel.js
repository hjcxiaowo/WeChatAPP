/** 国内热门城市（选城市页） */
export const HOT_CITIES = [
	'上海',
	'北京',
	'广州',
	'深圳',
	'杭州',
	'成都',
	'重庆',
	'西安',
	'南京',
	'武汉',
	'三亚',
	'厦门',
	'昆明',
	'天津',
	'苏州',
	'青岛',
	'香港',
	'澳门',
	'台北'
]

/** 列表页筛选（对标参考图） */
export const LIST_FILTERS = [
	{ label: '促销', value: 'promo', type: 'promo' },
	{ label: '酒店品牌', value: 'brand', type: 'brand' },
	{ label: '人民币', value: 'CNY', type: 'currency' }
]

export const ROOM_FILTERS = [
	{ label: '礼遇价', value: 'benefit' },
	{ label: '含早餐', value: 'breakfast' },
	{ label: '大床', value: 'king' }
]

export const MEMBER_BENEFITS = [
	'视房态升房',
	'赠送早餐',
	'100USD酒店消费抵扣',
	'提前入住',
	'延迟退房',
	'欢迎礼遇'
]

import { ICONS } from '@/config/icons'

export const HOME_BENEFIT_ICONS = [
	{ icon: ICONS.benefitBreakfast, text: '高品质' },
	{ icon: ICONS.benefitCheckin, text: '超划算' },
	{ icon: ICONS.benefitCheckout, text: '好舒适' }
]

export const STAR_FILTERS = [
	{ label: '全部', value: '' },
	{ label: '五星', value: '5' },
	{ label: '四星', value: '4' }
]

export const PRICE_FILTERS = [
	{ label: '全部价格', value: '' },
	{ label: '¥3000以下', value: '0-3000' },
	{ label: '¥3000-5000', value: '3000-5000' },
	{ label: '¥5000以上', value: '5000-' }
]
