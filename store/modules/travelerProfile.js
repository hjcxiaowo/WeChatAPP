import { reactive, toRaw } from 'vue'
import { getStorage, setStorage } from '@/utils/storage'

const STORAGE_KEY = 'TRAVELER_PROFILE_V1'

function createDefault() {
	return {
		lastName: '',
		firstName: '',
		gender: '',
		phone: '',
		countryCode: '+86',
		email: '',
		idType: '身份证',
		idNumber: '',
		verified: false
	}
}

const state = reactive(createDefault())

function persist() {
	setStorage(STORAGE_KEY, { ...toRaw(state) })
}

function init() {
	const saved = getStorage(STORAGE_KEY, null)
	if (saved && typeof saved === 'object') {
		Object.assign(state, createDefault(), saved)
	}
}

function patch(partial) {
	if (!partial || typeof partial !== 'object') return
	Object.assign(state, partial)
	persist()
}

init()

export const travelerProfileStore = {
	state,
	patch,
	reset() {
		Object.assign(state, createDefault())
		persist()
	}
}
