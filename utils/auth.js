import { userStore } from '@/store'

export function isLoggedIn() {
	return userStore.isLoggedIn()
}
