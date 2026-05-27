import { isJwtToken } from '@/utils/tokenUtil'

/** 环星 / huanxingtour 登录 Cookie 名 */
export const YUEJIA_TOKEN_COOKIE = 'YueJiaToken'

export function parseYueJiaTokenFromHeaders(header = {}) {
	if (!header || typeof header !== 'object') return ''

	const setCookie = header['Set-Cookie'] || header['set-cookie'] || ''
	const raw = Array.isArray(setCookie) ? setCookie.join(';') : String(setCookie)
	const match = raw.match(/YueJiaToken=([^;,\s]+)/i)
	return match ? decodeURIComponent(match[1]) : ''
}

export function parseYueJiaTokenFromCookies(cookies = []) {
	if (!Array.isArray(cookies)) return ''
	const item = cookies.find((c) => c && (c.name === YUEJIA_TOKEN_COOKIE || c.key === YUEJIA_TOKEN_COOKIE))
	return item ? item.value || item.val || '' : ''
}

export function extractYueJiaToken(pack = {}) {
	return (
		parseYueJiaTokenFromCookies(pack.cookies) ||
		parseYueJiaTokenFromHeaders(pack.header) ||
		''
	)
}

/** 从 Set-Cookie 头提取 name=value（不含 Path/HttpOnly 等属性） */
function appendSetCookieParts(header = {}, parts = []) {
	if (!header || typeof header !== 'object') return
	const setCookie = header['Set-Cookie'] || header['set-cookie']
	if (!setCookie) return
	const chunks = Array.isArray(setCookie) ? setCookie : [String(setCookie)]
	chunks.forEach((chunk) => {
		const first = String(chunk).split(';')[0].trim()
		if (first.includes('=')) parts.push(first)
	})
}

/** 登录响应合并为 Cookie 请求头（含 ASP.NET_SessionId 等） */
export function buildCookieJarFromLoginPack(pack = {}, huanxingToken = '') {
	const parts = []
	const wxCookies = pack.cookies
	if (Array.isArray(wxCookies)) {
		wxCookies.forEach((c) => {
			if (c && c.name && c.value) {
				parts.push(`${c.name}=${c.value}`)
			}
		})
	}
	appendSetCookieParts(pack.header, parts)
	const yuejia = huanxingToken || extractYueJiaToken(pack)
	if (
		yuejia &&
		!isJwtToken(yuejia) &&
		!parts.some((p) => p.startsWith(`${YUEJIA_TOKEN_COOKIE}=`))
	) {
		parts.push(`${YUEJIA_TOKEN_COOKIE}=${yuejia}`)
	}
	const map = new Map()
	parts.forEach((p) => {
		const idx = p.indexOf('=')
		if (idx > 0) map.set(p.slice(0, idx), p)
	})
	return [...map.values()].join('; ')
}

/** 合并多段 Cookie 字符串（后者同名覆盖前者） */
export function mergeCookieJarStrings(...jars) {
	const map = new Map()
	jars.forEach((jar) => {
		String(jar || '')
			.split(';')
			.forEach((part) => {
				const p = part.trim()
				if (!p) return
				const i = p.indexOf('=')
				if (i > 0) map.set(p.slice(0, i).trim(), p)
			})
	})
	return [...map.values()].join('; ')
}

/**
 * 环星请求 Cookie：仅用 YueJiaToken + cookieJar，不使用新后端 JWT
 * @param {string} huanxingToken 环星 YueJiaToken
 */
export function buildHuanxingCookieHeader(huanxingToken = '', cookieJar = '') {
	const jar = String(cookieJar || '').trim()
	const yuejia = String(huanxingToken || '').trim()
	if (jar) {
		if (yuejia && !jar.includes(`${YUEJIA_TOKEN_COOKIE}=`)) {
			return `${jar}; ${YUEJIA_TOKEN_COOKIE}=${yuejia}`
		}
		return jar
	}
	if (yuejia) return `${YUEJIA_TOKEN_COOKIE}=${yuejia}`
	return ''
}

/** ASP.NET 风格：{ Code, Msg }，Code===0 为成功 */
export function isHuanxingOk(body) {
	if (!body || typeof body !== 'object') return false
	if (typeof body.Code === 'number') return body.Code === 0
	if (typeof body.code === 'number') return body.code === 0
	return true
}

export function huanxingErrorMessage(body) {
	if (!body || typeof body !== 'object') return '登录失败'
	return body.Msg || body.msg || body.message || '登录失败'
}
