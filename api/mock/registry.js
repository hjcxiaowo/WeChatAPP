/**
 * Mock：非 /api/app/ 的旧业务路径 + 全量 mock 模式
 * 环星线上接口已停用，dev/prod 下酒店/订单等走此处 Mock
 */

import {
	AUTH_CHANGE_PASSWORD_PATH,
	AUTH_CHANGE_PASSWORD_SEND_CODE_PATH,
	AUTH_LOGIN_PATH,
	AUTH_ME_PATH,
	AUTH_REGISTER_PATH,
	HOTEL_SEARCH_SUGGEST_PATH,
	WX_ONE_TAP_LOGIN_PATH
} from '@/config/appApi'
import { queryMockHuanxingOrders } from './huanxingOrders'
import { parseParsStrOrderBody } from '@/utils/huanxingOrder'

function delay(ms, value) {
	return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

const MOCK_DELAY = 320

/** Mock 修改密码验证码（不发短信，联调请查库；Mock 固定 888888） */
const MOCK_CHANGE_PWD_CODE = '888888'
const mockChangePwdPhones = new Set()

function fail(message, code = 400) {
	return { code, message, data: null }
}

export async function resolveMock(options) {
	const { url = '', method = 'GET', data = {} } = options
	const path = String(url).split('?')[0]
	const m = String(method).toUpperCase()

	if (path === WX_ONE_TAP_LOGIN_PATH && m === 'POST') {
		if (!data.code) {
			return delay(MOCK_DELAY, {
				statusCode: 200,
				succeeded: false,
				data: null,
				errors: { message: 'code 不能为空' },
				timestamp: Date.now()
			})
		}
		if (!data.phoneCode && !data.phone) {
			return delay(MOCK_DELAY, {
				statusCode: 200,
				succeeded: false,
				data: null,
				errors: { message: '请先授权手机号' },
				timestamp: Date.now()
			})
		}
		return delay(MOCK_DELAY, {
			statusCode: 200,
			succeeded: true,
			data: {
				token: 'mock-jwt-' + Date.now(),
				refreshToken: 'mock-refresh-' + Date.now(),
				userId: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
				phone: '13800138000',
				openId: 'mock-openid-bound',
				isNewUser: false,
				needPhoneAuth: false
			},
			errors: null,
			timestamp: Date.now()
		})
	}

	function mockAuthTokenEnvelope(extra = {}) {
		return delay(MOCK_DELAY, {
			statusCode: 200,
			succeeded: true,
			data: {
				token: 'mock-jwt-' + Date.now(),
				refreshToken: 'mock-refresh-' + Date.now(),
				userId: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
				phone: extra.phone || '13800138000',
				nickname: extra.nickname || '寰星会员',
				isNewUser: !!extra.isNewUser
			},
			errors: null,
			timestamp: Date.now()
		})
	}

	if (path === AUTH_LOGIN_PATH && m === 'POST') {
		const account = String(data.account || data.phone || '').trim()
		const password = String(data.password || '').trim()
		if (!account || !password) {
			return delay(MOCK_DELAY, {
				statusCode: 200,
				succeeded: false,
				data: null,
				errors: { message: '请输入账号和密码' },
				timestamp: Date.now()
			})
		}
		if (account === 'test09' && password === '88888888') {
			return mockAuthTokenEnvelope({ phone: account, nickname: account })
		}
		return delay(MOCK_DELAY, {
			statusCode: 200,
			succeeded: false,
			data: null,
			errors: { message: '账号或密码错误（Mock：test09 / 88888888）' },
			timestamp: Date.now()
		})
	}

	if (path === AUTH_REGISTER_PATH && m === 'POST') {
		const account = String(data.account || '').trim()
		const password = String(data.password || '').trim()
		if (!account || !password) {
			return delay(MOCK_DELAY, {
				statusCode: 200,
				succeeded: false,
				data: null,
				errors: { message: '请填写账号与密码' },
				timestamp: Date.now()
			})
		}
		return mockAuthTokenEnvelope({
			phone: account,
			nickname: account,
			isNewUser: true
		})
	}

	if (path === AUTH_CHANGE_PASSWORD_SEND_CODE_PATH && m === 'POST') {
		const phone = String(data.phone || '').trim()
		if (!/^\d{11}$/.test(phone)) {
			return delay(MOCK_DELAY, {
				statusCode: 200,
				succeeded: false,
				data: null,
				errors: { message: '请输入 11 位手机号' },
				timestamp: Date.now()
			})
		}
		mockChangePwdPhones.add(phone)
		return delay(MOCK_DELAY, {
			statusCode: 200,
			succeeded: true,
			data: {
				message: '验证码已发送',
				resendSeconds: 60,
				expireSeconds: 600
			},
			errors: null,
			timestamp: Date.now()
		})
	}

	if (path === AUTH_CHANGE_PASSWORD_PATH && m === 'POST') {
		const phone = String(data.phone || '').trim()
		const code = String(data.code || '').trim()
		const password = String(data.password || '').trim()
		const confirmPassword = String(data.confirmPassword || '').trim()
		if (!phone || !code || !password) {
			return delay(MOCK_DELAY, {
				statusCode: 200,
				succeeded: false,
				data: null,
				errors: { message: '请填写完整信息' },
				timestamp: Date.now()
			})
		}
		if (password !== confirmPassword) {
			return delay(MOCK_DELAY, {
				statusCode: 200,
				succeeded: false,
				data: null,
				errors: { message: '两次输入的密码不一致' },
				timestamp: Date.now()
			})
		}
		if (!mockChangePwdPhones.has(phone)) {
			return delay(MOCK_DELAY, {
				statusCode: 200,
				succeeded: false,
				data: null,
				errors: { message: '请先获取验证码' },
				timestamp: Date.now()
			})
		}
		if (code !== MOCK_CHANGE_PWD_CODE) {
			return delay(MOCK_DELAY, {
				statusCode: 200,
				succeeded: false,
				data: null,
				errors: { message: `验证码错误（Mock：${MOCK_CHANGE_PWD_CODE}）` },
				timestamp: Date.now()
			})
		}
		mockChangePwdPhones.delete(phone)
		return delay(MOCK_DELAY, {
			statusCode: 200,
			succeeded: true,
			data: { phone, changed: true },
			errors: null,
			timestamp: Date.now()
		})
	}

	if (path === AUTH_ME_PATH && m === 'GET') {
		return delay(MOCK_DELAY, {
			userId: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
			phone: '13800138000',
			openId: 'mock-openid-bound',
			nickname: '寰星会员',
			avatar: '/static/logo.png',
			orderTotalCount: 2,
			pendingPaymentCount: 1,
			pendingConfirmCount: 0,
			upcomingOrderCount: 1,
			completedOrderCount: 0,
			refundCount: 0,
			availableBalance: 10000,
			frozenBalance: 0
		})
	}

	if (path === '/Home/login' && m === 'POST') {
		const logincode = data.logincode || data.username || ''
		const password = data.password || ''
		if (!logincode || !password) {
			return delay(MOCK_DELAY, fail('请输入登录账号和密码'))
		}
		if (logincode === 'test09' && password === '88888888') {
			return delay(
				MOCK_DELAY,
				{
					code: 0,
					message: '登录成功',
					data: {
						token: 'mock-yuejia-token-' + logincode,
						cookieJar: '',
						logincode,
						user: { id: logincode, nickname: logincode, logincode }
					}
				}
			)
		}
		return delay(MOCK_DELAY, fail('账号或密码错误（Mock：test09 / 88888888）'))
	}

	if (path === HOTEL_SEARCH_SUGGEST_PATH && m === 'GET') {
		const qm = String(url).match(/[?&]keyword=([^&]*)/)
		const keyword = decodeURIComponent(
			(qm && qm[1]) || data.keyword || ''
		).trim()
		if (!keyword) {
			return delay(MOCK_DELAY, [])
		}
		return delay(MOCK_DELAY, [
			{
				type: 'destination',
				title: keyword,
				subTitle: '目的地',
				cityName: keyword
			},
			{
				type: 'hotel',
				title: `${keyword} · 示例酒店`,
				subTitle: 'Mock 城市',
				hotelId: 'mock-hotel-1',
				hotelCode: 'MOCK-HT-001',
				cityName: keyword
			}
		])
	}

	if (path === '/Hotel/HotelPriceQuery' && m === 'POST') {
		const hotelCode = String(data.hotelCode || '').trim() || 'YJ-MOCK'
		return delay(MOCK_DELAY, {
			Code: 0,
			Msg: 'OK',
			Data: {
				StartDate: '05月20日',
				EndDate: '05月21日',
				FewNights: 1,
				BaseRoomModelList: [
					{
						roomcode: 0,
						roomname: '其他',
						HotelPriceDtoList: [
							{
								HotelCode: hotelCode,
								SupCode: 'Tboh',
								SearchCode: 'MOCK-SEARCH-1',
								SupRoomName: 'deluxe room, 1 king bed',
								TotalPriceRMB: 1099,
								IsBreakfast: false,
								FreeCancelDateStr: '2026-05-17 00:00:00',
								SupRoomStock: 1,
								AuxiliaryJson: '{"MealType":"RoomOnly"}'
							}
						]
					}
				]
			}
		})
	}

	if (path === '/Hotel/HotelListQuerys' && m === 'POST') {
		return delay(MOCK_DELAY, [
			{
				Code: 'YJ-MOCK-H1',
				Name: 'Mock 酒店',
				NameEn: 'Mock Hotel',
				LowestPrice: '999',
				Address: '示例地址',
				StarLevel: 5
			}
		])
	}

	if (path === '/Order/GetOrderList' && m === 'POST') {
		const orderBody = data.parsStr ? parseParsStrOrderBody(data.parsStr) : data
		return delay(MOCK_DELAY, queryMockHuanxingOrders(orderBody))
	}

	if (path.startsWith('/Hotel/List') && m === 'GET') {
		return delay(MOCK_DELAY, {
			data: '<html>mock session</html>',
			header: {},
			cookies: [],
			statusCode: 200
		})
	}

	return delay(MOCK_DELAY, fail('Mock 未实现：' + m + ' ' + path, 404))
}
