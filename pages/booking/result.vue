<template>
	<view class="page">
		<booking-steps :current="4" />
		<view class="result-card">
			<app-icon
				class="icon"
				:src="success ? ICONS.successCircle : ICONS.search"
				:size="120"
			/>
			<view class="title">{{ titleText }}</view>
			<view v-if="orderId" class="order">订单号：{{ orderId }}</view>
			<view v-if="total" class="order">金额：{{ currency }} {{ displayTotal }}</view>
			<view class="hint">{{ hintText }}</view>
		</view>
		<view v-if="polling" class="polling-tip">正在确认预订结果…</view>
		<view class="actions">
			<view class="btn primary" @tap="goOrders">查看订单</view>
			<view class="btn ghost" @tap="goHome">返回首页</view>
		</view>
	</view>
</template>

<script>
	import { router } from '@/router'
	import { ROUTES } from '@/router/routes'
	import { pollOrderUntilConfirmed } from '@/utils/pollOrderStatus'
	import BookingSteps from '@/components/booking/booking-steps.vue'
	import AppIcon from '@/components/common/app-icon.vue'
	import { ICONS } from '@/config/icons'

	export default {
		components: { BookingSteps, AppIcon },
		data() {
			return {
				ICONS,
				orderId: '',
				total: '',
				currency: 'CNY',
				mode: '',
				polling: false,
				success: false,
				hintText: ''
			}
		},
		computed: {
			titleText() {
				if (this.polling) return '预订处理中'
				if (this.success) return '预订成功'
				return '预订处理中'
			},
			displayTotal() {
				const n = Number(this.total)
				if (Number.isNaN(n)) return this.total
				return n.toLocaleString('zh-CN', {
					minimumFractionDigits: 2,
					maximumFractionDigits: 2
				})
			}
		},
		onLoad(query) {
			this.orderId = (query && query.orderId) || ''
			this.total = (query && query.total) || ''
			this.mode = (query && query.mode) || ''
			if (this.mode === 'poll' && this.orderId) {
				this.startPoll()
			} else if (this.orderId) {
				this.success = true
				this.hintText = '您的订单已提交，可在「我的订单」查看详情。'
			} else {
				this.hintText = '未获取到订单号，请到订单列表查看。'
			}
		},
		methods: {
			async startPoll() {
				this.polling = true
				this.success = false
				this.hintText = '已冻结账户余额，正在向酒店确认预订，请稍候…'
				try {
					const order = await pollOrderUntilConfirmed(this.orderId, {
						maxAttempts: 10,
						intervalMs: 1000
					})
					if (order && order.status === 'confirmed') {
						this.success = true
						this.hintText =
							order.statusText || '预订已确认，祝您入住愉快。'
						if (order.totalAmount) {
							this.total = String(order.totalAmount)
						}
					} else {
						this.hintText =
							'酒店确认可能需要一些时间，请稍后在「我的订单」查看状态。'
					}
				} catch (e) {
					this.hintText =
						(e && e.message) ||
						'确认失败，请到订单列表查看或联系客服。'
				} finally {
					this.polling = false
				}
			},
			goHome() {
				router.switchTab(ROUTES.home).catch(() => {})
			},
			goOrders() {
				router.navigateTo(ROUTES.orderList).catch(() => {})
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.page {
		min-height: 100vh;
		background: $color-bg;
	}

	.result-card {
		margin: $spacing-lg;
		padding: 64rpx $spacing-lg;
		background: $color-card;
		border-radius: $radius-card;
		text-align: center;
	}

	.icon {
		display: block;
		margin: 0 auto $spacing-md;
	}

	.title {
		font-size: 36rpx;
		font-weight: 600;
		color: $color-text;
	}

	.order {
		margin-top: $spacing-md;
		font-size: 28rpx;
		color: $color-text;
	}

	.hint {
		margin-top: $spacing-md;
		font-size: 26rpx;
		color: $color-text-secondary;
		line-height: 1.5;
	}

	.polling-tip {
		text-align: center;
		font-size: 26rpx;
		color: #2aa8b8;
		margin-bottom: $spacing-md;
	}

	.actions {
		padding: 0 $spacing-lg;
	}

	.btn {
		height: 88rpx;
		line-height: 88rpx;
		text-align: center;
		border-radius: $radius-btn;
		font-size: 30rpx;
		margin-bottom: $spacing-md;
	}

	.primary {
		background: $color-primary;
		color: #fff;
	}

	.ghost {
		background: $color-card;
		color: $color-primary;
		border: 1rpx solid $color-primary;
	}
</style>
