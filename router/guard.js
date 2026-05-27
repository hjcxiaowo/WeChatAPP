import { ROUTES } from './routes'
import { isLoggedIn } from '@/utils/auth'

const WHITE_LIST = [ROUTES.login]

/** 仅以下路径需要登录；其余默认可浏览（订房类小程序常见策略） */
const REQUIRES_AUTH = ['/pages/booking/payment']

export function canAccess(url) {
	const path = String(url || '').split('?')[0]
	if (WHITE_LIST.includes(path)) {
		return true
	}
	if (REQUIRES_AUTH.length === 0) {
		return true
	}
	const need = REQUIRES_AUTH.some((prefix) => path.startsWith(prefix))
	if (!need) {
		return true
	}
	return isLoggedIn()
}
