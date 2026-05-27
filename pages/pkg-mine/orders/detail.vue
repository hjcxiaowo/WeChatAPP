<template>
	<view class="page">
		<view v-if="loading" class="loading">加载中…</view>
		<view v-else-if="!order" class="loading">订单不存在</view>
		<template v-else>
			<view class="status-card">
				<text class="status">{{ statusLabel(order.status, order.statusText) }}</text>
				<text class="oid">{{ order.orderId }}</text>
			</view>

			<view class="card">
				<view class="hotel">{{ order.hotelName || '酒店' }}</view>
				<view v-if="order.roomName" class="room">{{ order.roomName }}</view>
				<view v-if="order.checkIn" class="line">
					入住 {{ order.checkIn }} · 离店 {{ order.checkOut }}
				</view>
			</view>

			<view class="card">
				<view class="row">
					<text class="lbl">订单金额</text>
					<text class="val">{{ order.currency || 'CNY' }} {{ amountText }}</text>
				</view>
				<view v-if="order.payTime" class="row">
					<text class="lbl">支付时间</text>
					<text class="val">{{ order.payTime }}</text>
				</view>
				<view v-if="order.createTime" class="row">
					<text class="lbl">下单时间</text>
					<text class="val">{{ order.createTime }}</text>
				</view>
			</view>

			<view v-if="order.status === 'pending_confirm'" class="tip-card">
				<text>预订处理中，酒店确认后订单状态将更新为「预订成功」。</text>
			</view>

			<view v-if="order.status === 'pending_pay'" class="foot">
				<view class="btn-pay" @tap="onContinuePay">继续支付</view>
			</view>
		</template>
	</view>
</template>

<script>
	import { appOrderApi, bookingApi } from '@/api'
	import { resolveAppOrderStatusLabel } from '@/config/appOrder'
	import { preOrderToDraftPatch } from '@/utils/appBooking'
	import { bookingDraftStore } from '@/store'
	import { router } from '@/router'
	import { ROUTES } from '@/router/routes'

	export default {
		data() {
			return {
				loading: true,
				order: null,
				orderId: ''
			}
		},
		computed: {
			amountText() {
				const n = Number(this.order && this.order.totalAmount)
				if (Number.isNaN(n)) return '0.00'
				return n.toLocaleString('zh-CN', {
					minimumFractionDigits: 2,
					maximumFractionDigits: 2
				})
			}
		},
		onLoad(query) {
			this.orderId = (query && query.orderId) || (query && query.id) || ''
			if (!this.orderId) {
				uni.showToast({ title: '订单号无效', icon: 'none' })
				setTimeout(() => uni.navigateBack(), 1200)
				return
			}
			this.loadOrder()
		},
		methods: {
			statusLabel(status, statusText = '') {
				return resolveAppOrderStatusLabel(status, statusText)
			},
			async loadOrder() {
				this.loading = true
				try {
					const res = await appOrderApi.getOrder(this.orderId)
					this.order = (res && res.data) || null
					if (this.order && this.order.hotelName) {
						uni.setNavigationBarTitle({ title: '订单详情' })
					}
				} catch (e) {
					uni.showToast({
						title: (e && e.message) || '加载失败',
						icon: 'none'
					})
					this.order = null
				} finally {
					this.loading = false
				}
			},
			async onContinuePay() {
				const preOrderId = this.order && this.order.preOrderId
				if (!preOrderId) {
					uni.showToast({ title: '请重新预订', icon: 'none' })
					return
				}
				uni.showLoading({ title: '加载中…', mask: true })
				try {
					const res = await bookingApi.getPreOrder(preOrderId)
					const pre = (res && res.data) || {}
					if (pre.status === 'cancelled') {
						uni.showToast({ title: '预订单已超时', icon: 'none' })
						return
					}
					bookingDraftStore.patch(preOrderToDraftPatch(pre))
					if (pre.hotel && pre.hotel.hotelName) {
						bookingDraftStore.patch({ hotelName: pre.hotel.hotelName })
					}
					if (pre.room && pre.room.roomTypeName) {
						bookingDraftStore.patch({ roomTypeName: pre.room.roomTypeName })
					}
					if (pre.stay) {
						bookingDraftStore.patch({
							checkIn: pre.stay.checkIn || bookingDraftStore.state.checkIn,
							checkOut: pre.stay.checkOut || bookingDraftStore.state.checkOut,
							rooms: pre.stay.roomCount ?? bookingDraftStore.state.rooms,
							adults: pre.stay.roomAdults ?? bookingDraftStore.state.adults,
							children: pre.stay.roomChildrens ?? bookingDraftStore.state.children
						})
					}
					router.navigateTo(ROUTES.bookingPayment).catch(() => {})
				} catch (e) {
					uni.showToast({
						title: (e && e.message) || '加载失败',
						icon: 'none'
					})
				} finally {
					uni.hideLoading()
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.page {
		min-height: 100vh;
		background: $color-bg;
		padding-bottom: 120rpx;
	}

	.loading {
		padding: 80rpx;
		text-align: center;
		color: $color-text-secondary;
	}

	.status-card {
		margin: $spacing-md;
		padding: $spacing-lg;
		background: linear-gradient(145deg, #3eb8c4, #2aa8b8);
		border-radius: $radius-card;
		color: #fff;
	}

	.status {
		font-size: 36rpx;
		font-weight: 600;
	}

	.oid {
		display: block;
		margin-top: 12rpx;
		font-size: 24rpx;
		opacity: 0.9;
	}

	.card {
		margin: $spacing-md;
		padding: $spacing-lg;
		background: $color-card;
		border-radius: $radius-card;
	}

	.hotel {
		font-size: 32rpx;
		font-weight: 600;
	}

	.room,
	.line {
		margin-top: 8rpx;
		font-size: 26rpx;
		color: $color-text-secondary;
	}

	.row {
		display: flex;
		justify-content: space-between;
		padding: 12rpx 0;
		font-size: 28rpx;
	}

	.lbl {
		color: $color-text-secondary;
	}

	.val {
		font-weight: 500;
	}

	.tip-card {
		margin: $spacing-md;
		padding: $spacing-md $spacing-lg;
		background: #fff8e6;
		border-radius: $radius-card;
		font-size: 26rpx;
		color: #8a6d3b;
		line-height: 1.5;
	}

	.foot {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		padding: $spacing-md $spacing-lg calc($spacing-md + env(safe-area-inset-bottom));
		background: $color-card;
		box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.06);
	}

	.btn-pay {
		height: 88rpx;
		line-height: 88rpx;
		text-align: center;
		background: linear-gradient(90deg, #3eb8c4, #2aa8b8);
		color: #fff;
		font-size: 30rpx;
		border-radius: 44rpx;
	}
</style>
