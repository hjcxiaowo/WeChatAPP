export const PLACEHOLDER_COVER = ''

export const HOME_BANNERS = [
	{ id: 1, title: '全球公务机调机运力分享', sub: '实时更新', tone: 'jet' },
	{ id: 2, title: '春季尊享礼遇', sub: '指定酒店住3付2', tone: 'gold' },
	{ id: 3, title: '亚太优惠精选', sub: '高端酒店', tone: 'sea' }
]

export const HOME_RECO_BLOCKS = [
	{ id: 'apac', title: '亚太优惠精选', sub: '查看详情', tone: 'apac' },
	{ id: 'eu', title: '欧美地标之旅', sub: '查看详情', tone: 'eu' }
]

/** 酒店封面渐变（无 CDN 时用） */
export function hotelCoverGradient(id = 'h1') {
	const tones = {
		h1: 'linear-gradient(160deg, #1a2a3a 0%, #3d5a6c 50%, #1a3a52 100%)',
		h2: 'linear-gradient(160deg, #2c2416 0%, #5c4a32 100%)',
		default: 'linear-gradient(145deg, #2a3540 0%, #4a6278 100%)'
	}
	return tones[id] || tones.default
}
