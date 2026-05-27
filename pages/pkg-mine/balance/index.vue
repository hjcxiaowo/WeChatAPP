<template>
	<view class="page">
		<view class="balance-card">
			<text class="lbl">可用余额（元）</text>
			<text class="amount">{{ availableText }}</text>
			<text v-if="frozen > 0" class="frozen">冻结中 {{ frozenText }} 元</text>
			<text class="hint">余额可用于酒店预订支付，具体规则以平台公告为准</text>
		</view>
		<view class="actions">
			<view class="action" @tap="toast('充值功能即将上线')">充值</view>
			<view class="action" @tap="goTransactions">明细</view>
		</view>
	</view>
</template>

<script>
	import { authApi } from '@/api'
	import { userStore } from '@/store'
	import { applyMeProfile } from '@/utils/authSession'
	import { ROUTES } from '@/router/routes'
	import { router } from '@/router'

	export default {
		data() {
			return {
				available: 0,
				frozen: 0
			}
		},
		computed: {
			availableText() {
				return this.formatMoney(this.available)
			},
			frozenText() {
				return this.formatMoney(this.frozen)
			}
		},
		onShow() {
			this.syncFromStore()
			this.fetchMe()
		},
		methods: {
			formatMoney(n) {
				return Number(n || 0).toLocaleString('zh-CN', {
					minimumFractionDigits: 2,
					maximumFractionDigits: 2
				})
			},
			syncFromStore() {
				const p = userStore.state.profile
				if (!p) return
				this.available = Number(p.availableBalance ?? 0) || 0
				this.frozen = Number(p.frozenBalance ?? 0) || 0
			},
			async fetchMe() {
				try {
					const res = await authApi.getMe()
					const profile = applyMeProfile(res)
					if (profile) {
						this.available = Number(profile.availableBalance) || 0
						this.frozen = Number(profile.frozenBalance) || 0
					}
				} catch {
					this.syncFromStore()
				}
			},
			toast(title) {
				uni.showToast({ title, icon: 'none' })
			},
			goTransactions() {
				router.navigateTo(ROUTES.mineBalanceTransactions).catch(() => {})
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.page {
		min-height: 100vh;
		background: $color-bg;
		padding: $spacing-md;
	}

	.balance-card {
		background: linear-gradient(145deg, #3eb8c4, #2aa8b8);
		border-radius: $radius-card;
		padding: 48rpx $spacing-lg;
		color: #fff;
	}

	.lbl {
		font-size: 26rpx;
		opacity: 0.9;
	}

	.amount {
		display: block;
		margin-top: 16rpx;
		font-size: 56rpx;
		font-weight: 700;
	}

	.frozen {
		display: block;
		margin-top: 12rpx;
		font-size: 24rpx;
		opacity: 0.85;
	}

	.hint {
		display: block;
		margin-top: 24rpx;
		font-size: 24rpx;
		opacity: 0.8;
		line-height: 1.5;
	}

	.actions {
		display: flex;
		gap: $spacing-md;
		margin-top: $spacing-lg;
	}

	.action {
		flex: 1;
		height: 88rpx;
		line-height: 88rpx;
		text-align: center;
		background: $color-card;
		border-radius: $radius-btn;
		font-size: 30rpx;
		color: $color-primary;
	}
</style>
