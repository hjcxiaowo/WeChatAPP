/** 新 C 端后端（JWT） */

/** 微信一键登录（仅已注册用户；新用户走 auth/register） */
export const WX_ONE_TAP_LOGIN_PATH = '/api/app/wx-mini/one-tap-login'

/** 账号密码登录 */
export const AUTH_LOGIN_PATH = '/api/app/auth/login'

/** 注册（设密后提交） */
export const AUTH_REGISTER_PATH = '/api/app/auth/register'

/** 修改密码：发送验证码（暂不发短信，验证码入库后查 SQL） */
export const AUTH_CHANGE_PASSWORD_SEND_CODE_PATH =
	'/api/app/auth/change-password/send-code'

/** 修改密码：提交新密码 */
export const AUTH_CHANGE_PASSWORD_PATH = '/api/app/auth/change-password'

/** 当前登录用户（静默登录 / 我的页） */
export const AUTH_ME_PATH = '/api/app/auth/me'

/** 酒店搜索联想（匿名可访问） */
export const HOTEL_SEARCH_SUGGEST_PATH = '/api/app/hotel/search-suggest'

/** 酒店明细 + 查价（需登录） */
export const HOTEL_DETAIL_PRICE_PATH = '/api/app/hotel/detail-price'

/** 酒店搜索列表（地区 + 可选关键词） */
export const HOTEL_SEARCH_LIST_PATH = '/api/app/hotel/search-list'

/** 预订：比价建预订单（阶段 A = detail-price 选中参考价） */
export const BOOKING_COMPARE_PRICE_PATH = '/api/app/booking/compare-price'

/** @deprecated 后端别名，优先 compare-price */
export const BOOKING_PRE_ORDER_PATH = BOOKING_COMPARE_PRICE_PATH

/** 查询/更新预订单 */
export function bookingPreOrderPath(preOrderId = '') {
	const id = String(preOrderId || '').trim()
	return id ? `/api/app/booking/pre-order/${encodeURIComponent(id)}` : '/api/app/booking/pre-order'
}

/** 余额确定下单（同步） */
export const BOOKING_CONFIRM_ORDER_PATH = '/api/app/booking/confirm-order'

export function bookingPreOrderCancelPath(preOrderId = '') {
	return `${bookingPreOrderPath(preOrderId)}/cancel`
}

/** 正式订单 */
export function appOrderPath(orderId = '') {
	const id = String(orderId || '').trim()
	return id ? `/api/app/order/${encodeURIComponent(id)}` : '/api/app/order'
}

export const APP_ORDER_LIST_PATH = '/api/app/order/list'

/** 钱包流水明细 */
export const WALLET_TRANSACTIONS_PATH = '/api/app/wallet/transactions'

/** @deprecated 请使用 AUTH_ME_PATH */
export const AUTH_SESSION_PATH = AUTH_ME_PATH

export function isAppApiUrl(url = '') {
	const path = String(url).split('?')[0]
	return path.startsWith('/api/app/')
}

/** 新后端路径统一放行（按 HTTP 方法由业务模块约束） */
export function isAllowedAppApi(url = '', method = 'GET') {
	return isAppApiUrl(url)
}
