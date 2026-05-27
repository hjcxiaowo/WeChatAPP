export function formatDate(d) {
	const date = d instanceof Date ? d : new Date(String(d).replace(/-/g, '/'))
	const y = date.getFullYear()
	const m = String(date.getMonth() + 1).padStart(2, '0')
	const day = String(date.getDate()).padStart(2, '0')
	return `${y}-${m}-${day}`
}

export function todayStr() {
	return formatDate(new Date())
}

export function addDays(dateStr, days) {
	const d = new Date(String(dateStr).replace(/-/g, '/'))
	d.setDate(d.getDate() + days)
	return formatDate(d)
}

export function compareDate(a, b) {
	const da = new Date(String(a).replace(/-/g, '/')).getTime()
	const db = new Date(String(b).replace(/-/g, '/')).getTime()
	return da - db
}

/** 保证离店晚于入住，至少 1 晚 */
export function normalizeStay(checkIn, checkOut) {
	let inDate = checkIn || todayStr()
	let outDate = checkOut || addDays(inDate, 1)
	if (compareDate(outDate, inDate) <= 0) {
		outDate = addDays(inDate, 1)
	}
	return { checkIn: inDate, checkOut: outDate }
}
