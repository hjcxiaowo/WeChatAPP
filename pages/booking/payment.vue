<template>
	<view class="page">
		<view v-if="pageLoading" class="loading">加载订单…</view>
		<template v-else-if="expired">
			<view class="expired-card">
				<text class="expired-title">预订单已超时</text>
				<text class="expired-hint">支付时限已过，请返回重新预订；超时关单由系统自动处理</text>
				<view class="btn-back" @tap="goDetailBack">返回</view>
			</view>
		</template>
		<template v-else>
			<pre-order-countdown
				:expire-at="draft.expireAt"
				:expire-seconds="draft.expireSeconds"
				:paused="submitting || cancelling || pageLoading"
				@expired="onCountdownExpired"
			/>

			<view class="card summary">
				<view class="hotel-name">{{ draft.hotelName || '酒店' }}</view>
				<view class="room-line">{{ draft.roomTypeName }}</view>
				<view class="stay-line">
					{{ draft.checkIn }} 至 {{ draft.checkOut }} · {{ guestRoomText }}
				</view>
			</view>

			<view class="card">
				<view class="section-title">支付方式</view>
				<view class="pay-item active">
					<view class="pay-head">
						<text class="pay-name">账户余额</text>
						<view class="radio on" />
					</view>
					<view class="balance-row">
						<text class="balance-lbl">可用余额</text>
						<text class="balance-val">{{ currency }} {{ balanceText }}</text>
					</view>
					<text v-if="balanceInsufficient" class="balance-warn">余额不足，请先充值</text>
				</view>
				<view class="pay-item disabled">
					<view>
						<text class="pay-name">微信支付</text>
						<view class="pay-sub">即将开通</view>
					</view>
				</view>
			</view>

			<view class="card guest-summary">
				<view class="section-title">入住信息</view>
				<text class="line">入住人：{{ guestLine }}</text>
				<text class="line">手机：{{ contactPhone }}</text>
				<text v-if="draft.specialRequest" class="line">备注：{{ draft.specialRequest }}</text>
			</view>

			<view class="card agree">
				<view class="check-row" @tap="agreed = !agreed">
					<image
						class="box-img"
						:src="agreed ? ICONS.checkboxOn : ICONS.checkboxOff"
						mode="aspectFit"
					/>
					<text>
						我已阅读并同意
						<text class="link" @tap.stop="openPolicy">预订条款</text>
						，确认使用账户余额支付并冻结相应金额。
					</text>
				</view>
			</view>

			<view class="cancel-row">
				<text
					class="cancel-link"
					:class="{ disabled: submitting || cancelling }"
					@tap="confirmCancelOrder"
				>
					取消订单
				</text>
			</view>
		</template>

		<view class="bar-placeholder" />
		<luxury-price-bar
			v-if="!pageLoading && !expired"
			:price="payTotal"
			:currency="draft.currency"
			button-text="余额支付"
			:disabled="!canPay"
			:lines="breakdownLines"
			@action="submit"
		/>
		<login-sheet />
	</view>
</template>

<script>
	import { bookingApi, authApi } from '@/api'
	import { bookingDraftStore, authUiStore, userStore } from '@/store'
	import { isLoggedIn } from '@/utils/auth'
	import { applyMeProfile } from '@/utils/authSession'
	import { preOrderToDraftPatch } from '@/utils/appBooking'
	import { isPreOrderExpired } from '@/utils/preOrderExpire'
	import { router } from '@/router'
	import { ROUTES } from '@/router/routes'
	import LuxuryPriceBar from '@/components/booking/luxury-price-bar.vue'
	import LoginSheet from '@/components/auth/login-sheet.vue'
	import PreOrderCountdown from '@/components/booking/pre-order-countdown.vue'
	import { ICONS } from '@/config/icons'

	export default {
		components: { LuxuryPriceBar, LoginSheet, PreOrderCountdown },
		data() {
			return {
				ICONS,
				agreed: false,
				submitting: false,
				cancelling: false,
				pageLoading: true,
				expired: false,
				expiredNotified: false,
				availableBalance: 0
			}
		},
		computed: {
			draft() {
				return bookingDraftStore.state
			},
			currency() {
				return this.draft.currency || 'CNY'
			},
			payTotal() {
				return this.draft.previewTotal || this.draft.priceInclTax || 0
			},
			balanceText() {
				const n = Number(this.availableBalance)
				return n.toLocaleString('zh-CN', {
					minimumFractionDigits: 2,
					maximumFractionDigits: 2
				})
			},
			balanceInsufficient() {
				return this.availableBalance < this.payTotal && this.payTotal > 0
			},
			guestRoomText() {
				return bookingDraftStore.getGuestRoomText()
			},
			guestLine() {
				const g = this.draft.guest || {}
				if (g.lastName && g.firstName) {
					return `${g.lastName}/${g.firstName}`
				}
				return g.name || '—'
			},
			contactPhone() {
				const c = this.draft.contact || {}
				const code = c.countryCode || '+86'
				return c.phone ? `${code} ${c.phone}` : '—'
			},
			breakdownLines() {
				const lines = this.draft.previewBreakdown || []
				if (lines.length) {
					return lines.map((line) => ({
						label: line.label,
						amount: `${this.currency} ${line.amount}`
					}))
				}
				return [{ label: '订单总额', amount: `${this.currency} ${this.payTotal}` }]
			},
			canPay() {
				return (
					this.agreed &&
					!this.submitting &&
					!this.cancelling &&
					!this.pageLoading &&
					!this.expired &&
					!this.balanceInsufficient &&
					!!this.draft.preOrderId
				)
			}
		},
		onLoad() {
			this.expired = false
			this.expiredNotified = false
			if (!this.draft.preOrderId) {
				uni.showToast({ title: '请先选择房型', icon: 'none' })
				setTimeout(() => uni.navigateBack(), 1200)
				return
			}
			if (this.draft.hotelName) {
				uni.setNavigationBarTitle({ title: '确认支付' })
			}
			if (!isLoggedIn()) {
				authUiStore.showLoginSheet({ redirect: ROUTES.bookingPayment, forced: true })
				return
			}
			this.initPage()
		},
		onShow() {
			if (this.draft.preOrderId && isLoggedIn() && !this.pageLoading) {
				this.refreshPreOrder().catch(() => {})
			}
		},
		methods: {
			async initPage() {
				this.pageLoading = true
				try {
					await Promise.all([this.refreshPreOrder(), this.refreshBalance()])
				} catch (e) {
					uni.showToast({
						title: (e && e.message) || '加载失败',
						icon: 'none'
					})
				} finally {
					this.pageLoading = false
				}
			},
			async refreshBalance() {
				const p = userStore.state.profile
				if (p && p.availableBalance != null) {
					this.availableBalance = Number(p.availableBalance) || 0
				}
				try {
					const res = await authApi.getMe()
					const profile = applyMeProfile(res)
					if (profile) {
						this.availableBalance = Number(profile.availableBalance) || 0
					}
				} catch {
					// 保留本地缓存余额
				}
			},
			async refreshPreOrder() {
				const id = this.draft.preOrderId
				if (!id) return
				const res = await bookingApi.getPreOrder(id)
				const pre = (res && res.data) || {}
				if (pre.status === 'cancelled') {
					this.markPreOrderExpired()
					return
				}
				if (pre.status && pre.status !== 'pending_pay') {
					// 已转正式单或处理中：不是「支付超时」
					if (!this.submitting) {
						this.expired = false
					}
					return
				}
				if (!this.submitting) {
					this.expired = false
				}
				bookingDraftStore.patch(preOrderToDraftPatch(pre))
				if (!this.submitting && isPreOrderExpired(pre.expireAt, pre.expireSeconds)) {
					this.markPreOrderExpired()
				}
			},
			/** 仅更新 UI；超时关单由后端处理，前端不调用 cancel */
			markPreOrderExpired() {
				if (this.submitting) return
				if (this.expired) return
				this.expired = true
				if (!this.expiredNotified) {
					this.expiredNotified = true
					uni.showToast({ title: '支付时限已过', icon: 'none' })
				}
			},
			onCountdownExpired() {
				this.markPreOrderExpired()
			},
			openPolicy() {
				router.navigateTo(ROUTES.legalUser).catch(() => {})
			},
			goDetailBack() {
				uni.navigateBack({ delta: 3 }).catch(() => {
					router.switchTab(ROUTES.home).catch(() => {})
				})
			},
			confirmCancelOrder() {
				if (this.submitting || this.cancelling || !this.draft.preOrderId) return
				uni.showModal({
					title: '取消订单',
					content: '确定放弃本次预订？取消后需重新选择房型。',
					confirmText: '确定取消',
					cancelText: '再想想',
					success: (res) => {
						if (res.confirm) {
							this.doCancelOrder()
						}
					}
				})
			},
			async doCancelOrder() {
				const id = this.draft.preOrderId
				if (!id || this.cancelling) return
				this.cancelling = true
				uni.showLoading({ title: '取消中…', mask: true })
				try {
					await bookingApi.cancelPreOrder(id, 'user_cancel')
					bookingDraftStore.patch({
						preOrderId: '',
						preOrderStatus: '',
						expireAt: '',
						expireSeconds: 0
					})
					uni.showToast({ title: '已取消', icon: 'none' })
					setTimeout(() => this.goDetailBack(), 600)
				} catch (e) {
					uni.showToast({
						title: (e && e.message) || '取消失败，请重试',
						icon: 'none'
					})
				} finally {
					uni.hideLoading()
					this.cancelling = false
				}
			},
			async submit() {
				if (!this.canPay || this.submitting) return
				if (!isLoggedIn()) {
					authUiStore.showLoginSheet({ redirect: ROUTES.bookingPayment, forced: true })
					return
				}

				this.submitting = true
				this.expired = false
				this.expiredNotified = false
				uni.showLoading({ title: '支付中…', mask: true })
				try {
					await bookingApi.updatePreOrder(
						this.draft.preOrderId,
						bookingDraftStore.state
					)
					const res = await bookingApi.confirmOrder(this.draft.preOrderId)
					const data = (res && res.data) || {}
					if (!data.orderId) {
						throw new Error('下单失败，未返回订单号')
					}

					bookingDraftStore.patch({
						orderId: data.orderId,
						orderStatus: data.status || 'pending_confirm',
						previewTotal: data.totalAmount || this.payTotal,
						preOrderId: '',
						preOrderStatus: '',
						expireAt: '',
						expireSeconds: 0
					})

					router
						.navigateTo(
							`${ROUTES.bookingResult}?orderId=${encodeURIComponent(data.orderId)}&total=${data.totalAmount || this.payTotal}&mode=poll`
						)
						.catch(() => {})
				} catch (e) {
					uni.showToast({
						title: (e && e.message) || '支付失败，请重试',
						icon: 'none'
					})
				} finally {
					uni.hideLoading()
					this.submitting = false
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
		padding-bottom: 160rpx;
	}

	.loading {
		padding: 80rpx;
		text-align: center;
		color: $color-text-secondary;
	}

	.expired-card {
		margin: $spacing-lg;
		padding: 48rpx $spacing-lg;
		background: $color-card;
		border-radius: $radius-card;
		text-align: center;
	}

	.expired-title {
		font-size: 34rpx;
		font-weight: 600;
		color: $color-text;
	}

	.expired-hint {
		display: block;
		margin-top: 16rpx;
		font-size: 26rpx;
		color: $color-text-secondary;
	}

	.btn-back {
		margin-top: 32rpx;
		height: 80rpx;
		line-height: 80rpx;
		background: $color-primary;
		color: #fff;
		border-radius: 40rpx;
		font-size: 30rpx;
	}

	.card {
		margin: $spacing-md;
		padding: $spacing-lg;
		background: $color-card;
		border-radius: $radius-card;
	}

	.summary .hotel-name {
		font-size: 32rpx;
		font-weight: 600;
	}

	.room-line,
	.stay-line {
		margin-top: 8rpx;
		font-size: 26rpx;
		color: $color-text-secondary;
	}

	.section-title {
		font-size: 32rpx;
		font-weight: 600;
		margin-bottom: $spacing-md;
	}

	.pay-item {
		padding: $spacing-md;
		border: 1rpx solid $color-border;
		border-radius: $radius-btn;
		margin-bottom: $spacing-md;
	}

	.pay-item.disabled {
		opacity: 0.5;
	}

	.pay-item.active {
		border-color: #2aa8b8;
	}

	.pay-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.pay-name {
		font-size: 30rpx;
		font-weight: 500;
	}

	.pay-sub {
		font-size: 24rpx;
		color: $color-text-secondary;
		margin-top: 8rpx;
	}

	.radio {
		width: 36rpx;
		height: 36rpx;
		border: 2rpx solid $color-border;
		border-radius: 50%;
	}

	.radio.on {
		border-color: #2aa8b8;
		background: radial-gradient(circle, #2aa8b8 40%, transparent 42%);
	}

	.balance-row {
		display: flex;
		justify-content: space-between;
		margin-top: 16rpx;
		font-size: 28rpx;
	}

	.balance-val {
		font-weight: 600;
		color: #2aa8b8;
	}

	.balance-warn {
		display: block;
		margin-top: 12rpx;
		font-size: 24rpx;
		color: #c45c26;
	}

	.guest-summary .line {
		display: block;
		font-size: 26rpx;
		color: $color-text-secondary;
		line-height: 1.6;
		margin-bottom: 8rpx;
	}

	.agree {
		font-size: 26rpx;
		color: $color-text-secondary;
		line-height: 1.5;
	}

	.check-row {
		display: flex;
		align-items: flex-start;
		gap: 12rpx;
	}

	.box-img {
		width: 36rpx;
		height: 36rpx;
		flex-shrink: 0;
	}

	.link {
		text-decoration: underline;
		color: $color-text;
	}

	.cancel-row {
		padding: 8rpx $spacing-md 0;
		text-align: center;
	}

	.cancel-link {
		font-size: 28rpx;
		color: $color-text-secondary;
		text-decoration: underline;
	}

	.cancel-link.disabled {
		opacity: 0.45;
	}

	.bar-placeholder {
		height: 140rpx;
	}
</style>
