import { ICONS } from '@/config/icons'
import { ROUTES } from '@/router/routes'

/** 订单快捷入口（tab 与订单列表 ORDER_LIST_TABS.key 一致） */
export const MINE_ORDER_ENTRIES = [
	{ key: 'pending_pay', label: '待付款', icon: ICONS.minePendingPay, tab: 'pending_pay' },
	{
		key: 'pending_confirm',
		label: '处理中',
		icon: ICONS.minePendingStay,
		tab: 'pending_confirm'
	},
	{ key: 'completed', label: '已完成', icon: ICONS.mineOrders, tab: 'completed' },
	{ key: 'cancelled', label: '已取消', icon: ICONS.mineRefund, tab: 'cancelled' }
	/** 一期无退款 Tab；角标仅待付款 pendingPaymentCount */
]

/** 资产条（余额与订单支付相关，点进余额页） */
export const MINE_ASSET_ENTRIES = [
	{ key: 'balance', label: '余额', icon: ICONS.mineWallet },
	{ key: 'coupon', label: '优惠券', icon: ICONS.promoCoupon },
	{ key: 'favorite', label: '收藏', icon: ICONS.mineFavorite }
]

/** 服务与工具（箭头标注项 + 常用扩展） */
export const MINE_TOOL_ENTRIES = [
	{ key: 'guests', label: '常用信息', icon: ICONS.mineContacts, route: ROUTES.mineGuests },
	{ key: 'balance', label: '余额', icon: ICONS.mineWallet, route: ROUTES.mineBalance },
	{ key: 'verify', label: '实名认证', icon: ICONS.mineVerified, route: ROUTES.mineVerify },
	{ key: 'agreement', label: '用户服务协议', icon: ICONS.mineAgreement, route: ROUTES.legalUser },
	{ key: 'feedback', label: '我要反馈', icon: ICONS.mineFeedback, route: ROUTES.mineFeedback },
	{ key: 'service', label: '联系客服', icon: ICONS.mineService, action: 'service' },
	{ key: 'settings', label: '设置', icon: ICONS.mineSettings, action: 'settings' }
]
