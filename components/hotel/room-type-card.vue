<template>
	<view class="room-card">
		<view class="main-row" @tap="toggleExpand">
			<view class="thumb" :style="{ background: thumbBg }">
				<image v-if="room.image" class="thumb-img" :src="room.image" mode="aspectFill" />
				<text v-if="room.imageCount" class="img-count">{{ room.imageCount }}</text>
			</view>
			<view class="info">
				<view class="title">{{ room.name }}</view>
				<view class="specs">
					<view class="spec-with-ic">
						<app-icon :src="ICONS.roomArea" :size="24" />
						<text>{{ room.area }}</text>
					</view>
					<view class="spec-with-ic">
						<app-icon :src="ICONS.roomGuest" :size="24" />
						<text>{{ room.guests }}人</text>
					</view>
					<view class="spec-with-ic">
						<app-icon :src="ICONS.roomBed" :size="24" />
						<text>{{ room.bed }}</text>
					</view>
					<view class="spec-with-ic">
						<app-icon :src="ICONS.roomView" :size="24" />
						<text>{{ room.view }}</text>
					</view>
				</view>
				<view class="badges">
					<app-icon :src="ICONS.badgeVip" :size="28" />
					<app-icon :src="ICONS.badgeEco" :size="28" />
				</view>
				<view class="from-price">
					<template v-if="hasFromPrice">
						<text class="cur">{{ currency }}</text>
						<text class="amt">{{ formatPrice(fromPrice) }}</text>
						<text class="unit">起/间/晚</text>
					</template>
					<text v-else class="no-quote">{{ noQuoteText }}</text>
					<arrow-icon :direction="expanded ? 'up' : 'down'" :size="22" />
				</view>
			</view>
		</view>

		<view v-if="expanded" class="plans">
			<view
				v-for="(plan, pi) in room.ratePlans"
				:key="plan.ratePlanId"
				class="plan"
				:class="{ selected: isSelected(plan) }"
			>
				<view class="plan-head">
					<app-icon :src="ICONS.badgeVip" :size="32" custom-class="crown" />
					<view class="plan-titles">
						<view class="plan-title">{{ plan.title }}</view>
						<view v-if="plan.subtitle" class="plan-sub">{{ plan.subtitle }}</view>
					</view>
					<view class="copy" @tap.stop="onCopy(plan)">
						<app-icon :src="ICONS.copy" :size="24" />
						<text>复制</text>
					</view>
				</view>
				<view v-if="plan.benefits && plan.benefits.length" class="benefit-box">
					<view v-for="(b, bi) in plan.benefits" :key="bi" class="b-item">
						<app-icon :src="ICONS.check" :size="22" />
						<text>{{ b }}</text>
					</view>
				</view>
				<view class="plan-meta">
					<view class="bf">
						<app-icon :src="ICONS.breakfast" :size="24" />
						<text>{{ plan.breakfast }}</text>
					</view>
					<view class="cp">
						<text>{{ plan.cancelPolicy }}</text>
						<arrow-icon direction="right" :size="20" />
					</view>
				</view>
				<view class="plan-foot">
					<view class="plan-price">
						<template v-if="planHasPrice(plan)">
							<text class="cur">{{ plan.currency || currency }}</text>
							<text class="amt">{{ formatPrice(plan.priceInclTax) }}</text>
							<text class="tax">含税费</text>
						</template>
						<text v-else class="no-quote-sm">{{ noQuoteText }}</text>
					</view>
					<view class="actions">
						<view class="svc" @tap.stop="onService">
							<app-icon :src="ICONS.serviceHeadset" :size="36" />
						</view>
						<view
							class="book-btn"
							:class="{ disabled: !planHasPrice(plan) }"
							@tap.stop="onBook(room, plan)"
						>
							预订
						</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { hotelCoverGradient } from '@/config/assets'
	import { ICONS } from '@/config/icons'
	import { formatPrice } from '@/utils/displayDate'
	import {
		HOTEL_NO_QUOTE_TEXT,
		normalizeHotelFromPrice
	} from '@/utils/hotelPrice'
	import AppIcon from '@/components/common/app-icon.vue'
	import ArrowIcon from '@/components/common/arrow-icon.vue'

	export default {
		components: { AppIcon, ArrowIcon },
		props: {
			room: { type: Object, required: true },
			currency: { type: String, default: 'CNY' },
			selectedPlanId: { type: String, default: '' }
		},
		emits: ['book', 'select'],
		data() {
			return { expanded: false, ICONS, noQuoteText: HOTEL_NO_QUOTE_TEXT }
		},
		computed: {
			thumbBg() {
				return hotelCoverGradient(this.room.roomTypeId)
			},
			fromPrice() {
				const roomPrice = normalizeHotelFromPrice(this.room.fromPrice)
				if (roomPrice != null) return roomPrice
				const p = (this.room.ratePlans || [])[0]
				return normalizeHotelFromPrice(p && p.priceInclTax)
			},
			hasFromPrice() {
				return this.fromPrice != null
			}
		},
		methods: {
			formatPrice,
			planHasPrice(plan) {
				return normalizeHotelFromPrice(plan && plan.priceInclTax) != null
			},
			toggleExpand() {
				this.expanded = !this.expanded
			},
			isSelected(plan) {
				return this.selectedPlanId === plan.ratePlanId
			},
			onCopy(plan) {
				uni.setClipboardData({
					data: plan.title || '',
					success: () => uni.showToast({ title: '已复制', icon: 'none' })
				})
			},
			onService() {
				uni.showToast({ title: '客服即将接入', icon: 'none' })
			},
			onBook(room, plan) {
				if (!this.planHasPrice(plan)) {
					uni.showToast({ title: HOTEL_NO_QUOTE_TEXT, icon: 'none' })
					return
				}
				this.$emit('book', { room, plan })
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.room-card {
		margin: $spacing-md;
		background: $color-card;
		border-radius: $radius-card;
		overflow: hidden;
	}

	.main-row {
		display: flex;
		padding: $spacing-md;
	}

	.thumb {
		width: 200rpx;
		height: 200rpx;
		border-radius: 12rpx;
		position: relative;
		flex-shrink: 0;
		overflow: hidden;
	}

	.thumb-img {
		width: 100%;
		height: 100%;
	}

	.img-count {
		position: absolute;
		right: 8rpx;
		bottom: 8rpx;
		font-size: 22rpx;
		color: #fff;
		background: rgba(0, 0, 0, 0.5);
		padding: 4rpx 10rpx;
		border-radius: 6rpx;
	}

	.info {
		flex: 1;
		margin-left: $spacing-md;
		min-width: 0;
	}

	.title {
		font-size: 30rpx;
		font-weight: 600;
		color: $color-text;
	}

	.specs {
		margin-top: 10rpx;
		font-size: 22rpx;
		color: $color-text-secondary;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12rpx;
	}

	.spec-with-ic {
		display: inline-flex;
		align-items: center;
		gap: 4rpx;
	}

	.badges {
		margin-top: 8rpx;
		display: flex;
		gap: 8rpx;
	}

	.from-price {
		margin-top: 16rpx;
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
	}

	.cur {
		font-size: 24rpx;
		margin-right: 4rpx;
	}

	.amt {
		font-size: 34rpx;
		font-weight: 600;
	}

	.unit {
		font-size: 22rpx;
		color: $color-text-secondary;
		margin-left: 6rpx;
	}

	.arrow {
		margin-left: auto;
		font-size: 22rpx;
		color: $color-text-secondary;
	}

	.plans {
		border-top: 1rpx solid $color-border;
		padding: 0 $spacing-md $spacing-md;
	}

	.plan {
		margin-top: $spacing-md;
		padding: $spacing-md;
		border: 1rpx solid $color-border;
		border-radius: $radius-btn;
	}

	.plan.selected {
		border-color: $color-accent;
		background: rgba(201, 169, 98, 0.06);
	}

	.plan-head {
		display: flex;
		align-items: flex-start;
		gap: 8rpx;
	}

	.crown {
		font-size: 28rpx;
	}

	.plan-titles {
		flex: 1;
	}

	.plan-title {
		font-size: 28rpx;
		font-weight: 600;
	}

	.plan-sub {
		margin-top: 6rpx;
		font-size: 22rpx;
		color: $color-text-secondary;
	}

	.copy {
		display: flex;
		align-items: center;
		gap: 4rpx;
		font-size: 24rpx;
		color: $color-primary;
	}

	.b-item {
		display: flex;
		align-items: flex-start;
		gap: 6rpx;
	}

	.cp {
		display: inline-flex;
		align-items: center;
		gap: 4rpx;
	}

	.benefit-box {
		margin-top: 12rpx;
		padding: 12rpx;
		background: $color-bg;
		border-radius: 8rpx;
		display: flex;
		flex-wrap: wrap;
		gap: 8rpx 16rpx;
	}

	.b-item {
		font-size: 22rpx;
		color: $color-text;
		width: 48%;
	}

	.plan-meta {
		margin-top: 12rpx;
		font-size: 24rpx;
		display: flex;
		gap: 24rpx;
	}

	.bf {
		display: inline-flex;
		align-items: center;
		gap: 6rpx;
		color: #2563eb;
	}

	.cp {
		color: $color-text-secondary;
	}

	.plan-foot {
		margin-top: 16rpx;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.plan-price .amt {
		font-size: 32rpx;
		font-weight: 600;
	}

	.tax {
		font-size: 22rpx;
		color: $color-text-secondary;
		margin-left: 8rpx;
	}

	.actions {
		display: flex;
		align-items: center;
		gap: 12rpx;
	}

	.svc {
		width: 72rpx;
		height: 72rpx;
		line-height: 72rpx;
		text-align: center;
		border: 1rpx solid $color-border;
		border-radius: 8rpx;
		font-size: 32rpx;
	}

	.no-quote,
	.no-quote-sm {
		font-size: 28rpx;
		color: $color-text-secondary;
		font-weight: 500;
	}

	.no-quote-sm {
		font-size: 26rpx;
	}

	.book-btn {
		min-width: 140rpx;
		height: 72rpx;
		line-height: 72rpx;
		text-align: center;
		background: $color-accent;
		color: #fff;
		font-size: 28rpx;
		border-radius: 8rpx;
		padding: 0 24rpx;
	}

	.book-btn.disabled {
		opacity: 0.45;
	}
</style>
