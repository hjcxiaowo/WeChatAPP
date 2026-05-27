/**
 * API 白名单：仅允许新 C 端 /api/app/*
 */

import { isAllowedAppApi, isAppApiUrl } from '@/config/appApi'

export function isAllowedApi(url = '', method = 'GET') {
	return isAppApiUrl(url) && isAllowedAppApi(url, method)
}

export const API_DISABLED_MESSAGE = '该接口未接入新后端（/api/app）'
