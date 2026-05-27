/**
 * 图标路径（/static 下）
 * TabBar 仅支持 png → pages.json
 */

const TABBAR = '/static/tabbar'
const I = '/static/icons'
const P = '/static/payment'

/** jiantou2.svg 默认朝左，旋转得到四向 */
export const ARROW_ROTATE = {
	left: '0deg',
	right: '180deg',
	up: '90deg',
	down: '-90deg'
}

/** 底部 Tab（icon_10frmptfd0q） */
export const TAB_ICONS = {
	home: `${TABBAR}/home.png`,
	homeActive: `${TABBAR}/home_active.png`,
	message: `${TABBAR}/message.png`,
	messageActive: `${TABBAR}/message_active.png`,
	me: `${TABBAR}/me.png`,
	meActive: `${TABBAR}/me_active.png`
}

export const ICONS = {
	arrow: `${I}/arrow.svg`,
	check: `${I}/check.svg`,
	play: `${I}/play.svg`,
	location: `${I}/location.svg`,
	phone: `${I}/phone.svg`,
	search: `${I}/search.svg`,
	copy: `${I}/copy.svg`,
	close: `${I}/close.svg`,
	info: `${I}/info.svg`,
	wechat: `${I}/wechat.svg`,
	checkboxOff: `${I}/checkbox-off.svg`,
	checkboxOn: `${I}/checkbox-on.svg`,
	serviceHeadset: `${I}/service-headset.svg`,
	successCircle: `${I}/success-circle.svg`,
	emptyHotel: `${I}/empty-hotel.svg`,
	benefitBreakfast: `${I}/benefit-breakfast.svg`,
	benefitCheckin: `${I}/benefit-checkin.svg`,
	benefitCheckout: `${I}/benefit-checkout.svg`,
	benefitUpgrade: `${I}/benefit-upgrade.svg`,
	badgeVip: `${I}/badge-vip.svg`,
	badgeEco: `${I}/badge-eco.svg`,
	tagCar: `${I}/tag-car.svg`,
	breakfast: `${I}/breakfast.svg`,
	cancelFree: `${I}/cancel-free.svg`,
	roomArea: `${I}/room/area.svg`,
	roomBed: `${I}/room/bed.svg`,
	roomView: `${I}/room/view.svg`,
	roomGuest: `${I}/room/guest.svg`,
	roomChildren: `${I}/room/children.svg`,
	mineOrders: `${I}/mine/orders.svg`,
	minePendingPay: `${I}/mine/pending-pay.svg`,
	minePendingStay: `${I}/mine/pending-stay.svg`,
	mineRefund: `${I}/mine/refund.svg`,
	mineContacts: `${I}/mine/contacts.svg`,
	mineWallet: `${I}/mine/wallet.svg`,
	mineVerified: `${I}/mine/verified.svg`,
	mineFeedback: `${I}/mine/feedback.svg`,
	mineAgreement: `${I}/mine/agreement.svg`,
	mineFavorite: `${I}/mine/favorite.svg`,
	mineService: `${I}/mine/service.svg`,
	mineSettings: `${I}/mine/settings.svg`,
	promoCoupon: `${I}/promo-coupon.svg`,
	promoLowprice: `${I}/promo-lowprice.svg`,
	promoPoints: `${I}/promo-points.svg`,
	payAmex: `${P}/amex.svg`,
	payVisa: `${P}/visa.svg`,
	payMastercard: `${P}/mastercard.svg`,
	payJcb: `${P}/jcb.svg`,
	payDiners: `${P}/diners.svg`
}

/** icon_9y8uaim80ka → 标准名 */
export const PACK_9Y8_MAP = {
	'jiantou2.svg': 'arrow.svg（默认左，旋转四向）',
	'dingwei.svg': 'location.svg',
	'dianhua.svg': 'phone.svg',
	'bofang.svg': 'play.svg',
	'mianji.svg': 'room/area.svg',
	'chuang.svg': 'room/bed.svg',
	'jingdianjingguan.svg': 'room/view.svg',
	'checkbox-weixuan.svg': 'checkbox-off.svg',
	'checkbox-xuanzhong.svg': 'checkbox-on.svg',
	'copy.svg': 'copy.svg',
	'service.svg': 'service-headset.svg + mine/service.svg',
	'orders.svg': 'mine/orders.svg',
	'favorites.svg': 'mine/favorite.svg',
	'settings.svg': 'mine/settings.svg',
	'success.svg': 'success-circle.svg',
	'empty.svg': 'empty-hotel.svg',
	'search.svg': 'search.svg',
	'close.svg': 'close.svg',
	'info.svg': 'info.svg',
	'wechat.svg': 'wechat.svg',
	'amex.svg': 'payment/amex.svg',
	'visa.svg': 'payment/visa.svg',
	'mastercard.svg': 'payment/mastercard.svg',
	'jcb.svg': 'payment/jcb.svg',
	'cc-diners-club.svg': 'payment/diners.svg'
}
