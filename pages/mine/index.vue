<template>
	<view class="page">
		<view class="hero">
			<view class="user-row" @tap="onUserTap">
				<image class="avatar" :src="avatar" mode="aspectFill" />
				<view class="info">
					<view class="nickname">{{ nickname }}</view>
					<view class="sub">{{ subText }}</view>
				</view>
				<arrow-icon v-if="!loggedIn" direction="right" :size="24" custom-class="arrow-white" />
			</view>

			<view class="member-card">
				<view class="member-left">
					<text class="member-level">V1 大众会员</text>
					<text class="member-benefit">享积分累积 · 专属客服</text>
				</view>
				<view class="member-btn" @tap="toast('会员权益即将上线')">查看权益</view>
			</view>
		</view>

		<view class="asset-bar">
			<view
				v-for="item in assetEntries"
				:key="item.key"
				class="asset-item"
				@tap="onAsset(item)"
			>
				<text class="asset-num">{{ assetCount(item.key) }}</text>
				<text class="asset-label">{{ item.label }}</text>
			</view>
		</view>

		<view class="card order-card">
			<view class="card-title-row">
				<text class="card-title">我的订单</text>
				<view class="card-more" @tap="goOrders('')">
					<text>全部订单</text>
					<arrow-icon direction="right" :size="20" />
				</view>
			</view>
			<view class="order-grid">
				<view
					v-for="item in orderEntries"
					:key="item.key"
					class="order-item"
					@tap="goOrders(item.tab)"
				>
					<app-icon :src="item.icon" :size="48" />
					<text class="grid-label">{{ item.label }}</text>
					<view v-if="orderBadge(item.key)" class="badge">{{ orderBadge(item.key) }}</view>
				</view>
			</view>
		</view>

		<view class="card">
			<view class="card-title">服务与工具</view>
			<view class="tool-grid">
				<view
					v-for="item in toolEntries"
					:key="item.key"
					class="tool-item"
					@tap="onTool(item)"
				>
					<app-icon :src="item.icon" :size="44" />
					<text class="grid-label">{{ item.label }}</text>
				</view>
			</view>
		</view>

		<view class="section-title">协议与账号</view>
		<view class="card list-card">
			<view class="cell" @tap="goLegal(ROUTES.legalPrivacy)">
				<text>隐私政策</text>
				<arrow-icon direction="right" :size="22" />
			</view>
			<view v-if="loggedIn" class="cell logout" @tap="logout">退出登录</view>
		</view>

		<!-- #ifdef APP-PLUS || H5 -->
		<view v-if="showDebug" class="section-title">开发调试</view>
		<view v-if="showDebug" class="card list-card">
			<view class="cell mono">Token：{{ tokenText }}</view>
		</view>
		<!-- #endif -->
	</view>
</template>

<script>
	import { authApi } from '@/api'
	import { authUiStore, userStore } from '@/store'
	import { applyMeProfile } from '@/utils/authSession'
	import { isSessionAuthFailure } from '@/utils/apiError'
	import { ROUTES } from '@/router/routes'
	import { router } from '@/router'
	import appConfig from '@/config/app'
	import { ICONS } from '@/config/icons'
	import { MINE_ORDER_ENTRIES, MINE_ASSET_ENTRIES, MINE_TOOL_ENTRIES } from '@/config/mine'
	import AppIcon from '@/components/common/app-icon.vue'
	import ArrowIcon from '@/components/common/arrow-icon.vue'

	export default {
		components: { AppIcon, ArrowIcon },
		data() {
			return {
				ICONS,
				ROUTES,
				orderEntries: MINE_ORDER_ENTRIES,
				assetEntries: MINE_ASSET_ENTRIES,
				toolEntries: MINE_TOOL_ENTRIES,
				showDebug: appConfig.showDebug === true,
				loggedIn: false,
				tokenText: '',
				nickname: '未登录',
				avatar: '/static/logo.png',
				phoneText: '',
				meLoading: false,
				orderTotalCount: 0,
				orderCounts: {
					pending_pay: 0,
					pending_confirm: 0,
					completed: 0,
					refund: 0
				},
				availableBalance: 0,
				assetStats: { coupon: 0, favorite: 0, points: 0 }
			}
		},
		computed: {
			subText() {
				if (!this.loggedIn) return '登录后预订与查看订单'
				const parts = []
				if (this.phoneText) parts.push(this.phoneText)
				if (this.availableBalance > 0) {
					parts.push(`余额 ¥${this.balanceShort}`)
				}
				return parts.length ? parts.join(' · ') : '已登录'
			},
			balanceShort() {
				const n = Number(this.availableBalance) || 0
				return n >= 10000 ? `${(n / 10000).toFixed(2)}万` : n.toFixed(2)
			},
		},
		onShow() {
			this.refreshState()
			if (this.loggedIn) {
				this.fetchMe()
			}
		},
		methods: {
			refreshState() {
				this.loggedIn = userStore.isLoggedIn()
				this.tokenText = userStore.state.token ? 'JWT 已登录' : '无'
				const p = userStore.state.profile
				if (p && this.loggedIn) {
					this.applyProfileToView(p)
				} else {
					this.nickname = '点击登录'
					this.avatar = '/static/logo.png'
					this.phoneText = ''
					this.orderTotalCount = 0
					this.orderCounts = {
						pending_pay: 0,
						pending_confirm: 0,
						completed: 0,
						refund: 0
					}
					this.availableBalance = 0
				}
			},
			applyProfileToView(p) {
				this.nickname = p.nickname || '寰星会员'
				this.avatar = p.avatar || '/static/logo.png'
				this.phoneText = p.phone ? `手机 ${p.phone}` : ''
				this.orderTotalCount = Number(p.orderTotalCount ?? 0) || 0
				this.orderCounts = {
					pending_pay: Number(p.pendingPaymentCount ?? 0) || 0,
					pending_confirm: Number(p.pendingConfirmCount ?? 0) || 0,
					completed: Number(p.completedOrderCount ?? 0) || 0,
					refund: Number(p.refundCount ?? 0) || 0
				}
				this.availableBalance = Number(p.availableBalance ?? 0) || 0
			},
			async fetchMe() {
				if (this.meLoading) return
				this.meLoading = true
				try {
					const res = await authApi.getMe()
					const profile = applyMeProfile(res)
					if (profile) {
						this.applyProfileToView(profile)
					}
				} catch (err) {
					const msg = String((err && err.message) || '')
					if (isSessionAuthFailure({ message: msg })) {
						userStore.clearSession()
						this.refreshState()
						return
					}
					// 网络失败保留本地缓存展示
					const p = userStore.state.profile
					if (p) {
						this.applyProfileToView(p)
					}
				} finally {
					this.meLoading = false
				}
			},
			assetCount(key) {
				if (key === 'balance') {
					const n = Number(this.availableBalance) || 0
					return n >= 10000 ? `${(n / 10000).toFixed(1)}万` : n.toFixed(0)
				}
				return this.assetStats[key] != null ? this.assetStats[key] : 0
			},
			/** 仅待付款显示红色角标（pendingPaymentCount） */
			orderBadge(key) {
				if (key !== 'pending_pay') return 0
				const n = Number(this.orderCounts.pending_pay) || 0
				return n > 0 ? (n > 99 ? '99+' : n) : 0
			},
			requireLogin() {
				if (userStore.isLoggedIn()) return true
				authUiStore.showLoginSheet({ forced: true })
				return false
			},
			onUserTap() {
				if (!this.loggedIn) {
					authUiStore.showLoginSheet({ forced: false })
				}
			},
			goOrders(tab) {
				if (!this.requireLogin()) return
				const q = tab ? `?tab=${encodeURIComponent(tab)}` : ''
				router.navigateTo(`${ROUTES.orderList}${q}`).catch(() => {})
			},
			onAsset(item) {
				if (!this.requireLogin()) return
				if (item.key === 'balance') {
					router.navigateTo(ROUTES.mineBalance).catch(() => {})
					return
				}
				const map = {
					coupon: '优惠券中心即将上线',
					favorite: '收藏/历史即将上线',
					points: '积分商城即将上线'
				}
				this.toast(map[item.key] || '即将上线')
			},
			onTool(item) {
				if (item.route === ROUTES.legalUser || item.route === ROUTES.legalPrivacy) {
					router.navigateTo(item.route).catch(() => {})
					return
				}
				if (item.action === 'service') {
					this.onService()
					return
				}
				if (item.action === 'settings') {
					this.toast('设置页即将上线')
					return
				}
				if (item.route) {
					if (!this.requireLogin() && item.key !== 'agreement') return
					router.navigateTo(item.route).catch(() => {})
				}
			},
			goLegal(url) {
				router.navigateTo(url).catch(() => {})
			},
			onService() {
				uni.showModal({
					title: '联系客服',
					content: '客服热线：400-000-0000（示例）\n服务时间 9:00-21:00',
					showCancel: false
				})
			},
			logout() {
				uni.showModal({
					title: '退出登录',
					content: '确定退出当前账号？',
					success: (res) => {
						if (!res.confirm) return
						userStore.clearSession()
						this.orderCounts = {
						pending_pay: 0,
						pending_confirm: 0,
						completed: 0,
						refund: 0
					}
					this.availableBalance = 0
						this.orderTotalCount = 0
						this.refreshState()
						this.toast('已退出')
					}
				})
			},
			toast(title) {
				uni.showToast({ title, icon: 'none' })
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.page {
		min-height: 100vh;
		background: $color-bg;
		padding-bottom: 48rpx;
	}

	.hero {
		background: linear-gradient(180deg, #d4eef4 0%, #e8f6f9 55%, $color-bg 100%);
		padding: 24rpx $spacing-md 0;
	}

	.user-row {
		display: flex;
		align-items: center;
		padding: 16rpx 8rpx 24rpx;
	}

	.avatar {
		width: 112rpx;
		height: 112rpx;
		border-radius: 50%;
		background: #fff;
		border: 4rpx solid rgba(255, 255, 255, 0.8);
	}

	.info {
		flex: 1;
		margin-left: 24rpx;
		min-width: 0;
	}

	.nickname {
		font-size: 36rpx;
		font-weight: 600;
		color: $color-text;
	}

	.sub {
		margin-top: 8rpx;
		font-size: 26rpx;
		color: $color-text-secondary;
	}

	.member-card {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 0 0 20rpx;
		padding: 28rpx $spacing-lg;
		background: linear-gradient(135deg, #7ec8d8 0%, #5ab4c8 100%);
		border-radius: 16rpx;
		color: #fff;
	}

	.member-level {
		display: block;
		font-size: 30rpx;
		font-weight: 600;
	}

	.member-benefit {
		display: block;
		margin-top: 8rpx;
		font-size: 24rpx;
		opacity: 0.9;
	}

	.member-btn {
		padding: 10rpx 24rpx;
		background: rgba(255, 255, 255, 0.25);
		border-radius: 24rpx;
		font-size: 24rpx;
		flex-shrink: 0;
	}

	.asset-bar {
		display: flex;
		margin: 0 $spacing-md 20rpx;
		padding: 24rpx 0;
		background: $color-card;
		border-radius: $radius-card;
		box-shadow: 0 4rpx 20rpx rgba(26, 58, 82, 0.06);
	}

	.asset-item {
		flex: 1;
		text-align: center;
	}

	.asset-num {
		display: block;
		font-size: 36rpx;
		font-weight: 600;
		color: $color-text;
	}

	.asset-label {
		display: block;
		margin-top: 6rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
	}

	.card {
		margin: 0 $spacing-md $spacing-md;
		background: $color-card;
		border-radius: $radius-card;
		padding: $spacing-md $spacing-lg $spacing-lg;
		box-shadow: 0 4rpx 20rpx rgba(26, 58, 82, 0.05);
	}

	.card-title-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 8rpx;
	}

	.card-title {
		font-size: 30rpx;
		font-weight: 600;
	}

	.card-more {
		display: flex;
		align-items: center;
		gap: 4rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
	}

	.badge-inline {
		min-width: 32rpx;
		height: 32rpx;
		line-height: 32rpx;
		padding: 0 8rpx;
		background: #e74c3c;
		color: #fff;
		font-size: 20rpx;
		border-radius: 16rpx;
		text-align: center;
	}

	.order-grid {
		display: flex;
		padding-top: 16rpx;
	}

	.order-item {
		position: relative;
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 12rpx 0;
	}

	.tool-grid {
		display: flex;
		flex-wrap: wrap;
		padding-top: 8rpx;
	}

	.tool-item {
		width: 25%;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 20rpx 0;
	}

	.grid-label {
		margin-top: 10rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
		text-align: center;
	}

	.badge {
		position: absolute;
		top: 4rpx;
		right: 16rpx;
		min-width: 32rpx;
		height: 32rpx;
		line-height: 32rpx;
		padding: 0 8rpx;
		background: #e74c3c;
		color: #fff;
		font-size: 20rpx;
		border-radius: 16rpx;
		text-align: center;
	}

	.section-title {
		padding: 8rpx $spacing-lg 12rpx;
		font-size: 26rpx;
		color: $color-text-secondary;
	}

	.list-card {
		padding: 0 $spacing-lg;
	}

	.cell {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 32rpx 0;
		border-bottom: 1rpx solid $color-border;
		font-size: 30rpx;
	}

	.cell:last-child {
		border-bottom: none;
	}

	.phone-cell {
		position: relative;
	}

	.hidden-btn {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		opacity: 0;
	}

	.logout {
		justify-content: center;
		color: #c0392b;
	}

	.mono {
		font-size: 24rpx;
		color: $color-text-secondary;
		word-break: break-all;
	}
</style>
