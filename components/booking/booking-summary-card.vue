<template>
	<view class="summary-card">
		<view class="dates">
			<view class="d-col">
				<text class="d-num">{{ inHero.day }}</text>
				<text class="d-sub">{{ inHero.week }}</text>
				<text class="d-ym">{{ inHero.ym }}</text>
			</view>
			<view class="pill">{{ nights }}晚</view>
			<view class="d-col align-r">
				<text class="d-num">{{ outHero.day }}</text>
				<text class="d-sub">{{ outHero.week }}</text>
				<text class="d-ym">{{ outHero.ym }}</text>
			</view>
		</view>
		<view class="hotel">{{ draft.hotelName }}</view>
		<view class="room">{{ draft.roomTypeName }}</view>
		<view class="specs">{{ specsText }}</view>
		<view v-if="draft.ratePlanTitle" class="rate">
			<app-icon :src="ICONS.badgeVip" :size="32" custom-class="crown" />
			<text>{{ draft.ratePlanTitle }}</text>
		</view>
		<view v-if="benefits.length" class="benefit-box">
			<view v-for="(b, i) in benefits" :key="i" class="b">
				<app-icon :src="ICONS.check" :size="22" />
				<text>{{ b }}</text>
			</view>
		</view>
		<view class="policies">
			<view class="p">
				<app-icon :src="ICONS.breakfast" :size="24" />
				<text>含早餐</text>
			</view>
			<view class="p">
				<text>取消政策</text>
				<arrow-icon direction="right" :size="20" />
			</view>
		</view>
	</view>
</template>

<script>
	import { bookingDraftStore } from '@/store'
	import { ICONS } from '@/config/icons'
	import { formatDateHero } from '@/utils/displayDate'
	import AppIcon from '@/components/common/app-icon.vue'
	import ArrowIcon from '@/components/common/arrow-icon.vue'

	export default {
		components: { AppIcon, ArrowIcon },
		props: {
			benefits: { type: Array, default: () => [] }
		},
		data() {
			return { ICONS }
		},
		computed: {
			draft() {
				return bookingDraftStore.state
			},
			nights() {
				return bookingDraftStore.getStayNights()
			},
			inHero() {
				return formatDateHero(this.draft.checkIn)
			},
			outHero() {
				return formatDateHero(this.draft.checkOut)
			},
			specsText() {
				return `${this.draft.roomTypeName ? '' : ''}${bookingDraftStore.getGuestRoomText()}`
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.summary-card {
		margin: $spacing-md;
		padding: $spacing-lg;
		background: $color-card;
		border-radius: $radius-card;
		box-shadow: 0 8rpx 32rpx rgba(26, 58, 82, 0.1);
	}

	.dates {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.d-col {
		flex: 1;
	}

	.align-r {
		text-align: right;
	}

	.d-num {
		font-size: 56rpx;
		font-weight: 600;
		color: $color-text;
		line-height: 1.1;
	}

	.d-sub,
	.d-ym {
		display: block;
		font-size: 24rpx;
		color: $color-text-secondary;
		margin-top: 4rpx;
	}

	.pill {
		padding: 8rpx 20rpx;
		background: $color-bg;
		border-radius: 24rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
	}

	.hotel {
		margin-top: $spacing-md;
		font-size: 32rpx;
		font-weight: 600;
	}

	.room {
		margin-top: 8rpx;
		font-size: 28rpx;
		color: $color-text;
	}

	.specs {
		margin-top: 8rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
	}

	.rate {
		margin-top: $spacing-md;
		font-size: 28rpx;
		font-weight: 500;
		display: flex;
		align-items: center;
		gap: 8rpx;
	}

	.policies .p {
		display: inline-flex;
		align-items: center;
		gap: 6rpx;
	}

	.benefit-box {
		margin-top: 12rpx;
		padding: 12rpx;
		background: $color-bg;
		border-radius: 8rpx;
	}

	.b {
		display: flex;
		align-items: flex-start;
		gap: 6rpx;
		font-size: 24rpx;
		padding: 4rpx 0;
	}

	.policies {
		margin-top: 12rpx;
		display: flex;
		gap: 24rpx;
		font-size: 24rpx;
		color: #2563eb;
	}
</style>
