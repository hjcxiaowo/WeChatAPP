<template>
	<view class="hx-group">
		<view class="hx-parent">
			<text class="hx-parent-name">{{ room.parentName || room.name }}</text>
			<text v-if="room.planCount" class="hx-plan-count">{{ room.planCount }}个报价</text>
		</view>

		<view class="hx-table-head">
			<text class="col-meal">餐型 / 报价房型</text>
			<text class="col-cancel">取消政策</text>
			<text class="col-price">总价</text>
		</view>

		<view
			v-for="(plan, pi) in room.ratePlans"
			:key="plan.ratePlanId || pi"
			class="hx-row"
			:class="{ selected: isSelected(plan) }"
		>
			<view class="col-meal">
				<text class="meal-tag" :class="{ on: plan.mealType === '含早' }">{{ plan.mealType }}</text>
				<text class="child-name">{{ plan.title }}</text>
				<text v-if="plan.titleEn" class="child-en">{{ plan.titleEn }}</text>
			</view>
			<view class="col-cancel">
				<text class="cancel-txt">{{ plan.cancelPolicy }}</text>
			</view>
			<view class="col-price">
				<text class="price-num">{{ formatPrice(plan.priceInclTax) }}</text>
				<text class="price-unit">{{ plan.currency || currency }} 起</text>
				<view class="book-btn" @tap.stop="onBook(plan)">预订</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { formatPrice } from '@/utils/displayDate'

	export default {
		props: {
			room: { type: Object, required: true },
			currency: { type: String, default: 'CNY' },
			selectedPlanId: { type: String, default: '' }
		},
		emits: ['book'],
		methods: {
			formatPrice,
			isSelected(plan) {
				return this.selectedPlanId === plan.ratePlanId
			},
			onBook(plan) {
				this.$emit('book', { room: this.room, plan })
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.hx-group {
		margin: $spacing-md;
		background: $color-card;
		border-radius: $radius-card;
		overflow: hidden;
		box-shadow: 0 4rpx 20rpx rgba(4, 79, 159, 0.06);
	}

	.hx-parent {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 24rpx $spacing-md;
		background: linear-gradient(90deg, #f0f6fc 0%, #fff 100%);
		border-bottom: 1rpx solid $color-border;
	}

	.hx-parent-name {
		font-size: 30rpx;
		font-weight: 600;
		color: $color-primary;
	}

	.hx-plan-count {
		font-size: 22rpx;
		color: $color-text-secondary;
	}

	.hx-table-head {
		display: flex;
		padding: 12rpx $spacing-md;
		font-size: 22rpx;
		color: $color-text-secondary;
		background: $color-bg;
		border-bottom: 1rpx solid $color-border;
	}

	.hx-row {
		display: flex;
		padding: 20rpx $spacing-md;
		border-bottom: 1rpx solid $color-border;
		gap: 8rpx;
	}

	.hx-row:last-child {
		border-bottom: none;
	}

	.hx-row.selected {
		background: rgba(4, 79, 159, 0.04);
	}

	.col-meal {
		flex: 1.2;
		min-width: 0;
	}

	.col-cancel {
		flex: 1;
		min-width: 0;
	}

	.col-price {
		flex: 0.85;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		flex-shrink: 0;
	}

	.meal-tag {
		display: inline-block;
		font-size: 20rpx;
		padding: 2rpx 10rpx;
		border-radius: 4rpx;
		background: #f0f0f0;
		color: $color-text-secondary;
		margin-bottom: 8rpx;
	}

	.meal-tag.on {
		background: rgba(4, 79, 159, 0.1);
		color: $color-primary;
	}

	.child-name {
		display: block;
		font-size: 26rpx;
		color: $color-text;
		line-height: 1.35;
	}

	.child-en {
		display: block;
		margin-top: 4rpx;
		font-size: 22rpx;
		color: $color-text-secondary;
	}

	.cancel-txt {
		font-size: 22rpx;
		color: $color-text-secondary;
		line-height: 1.4;
	}

	.price-num {
		font-size: 30rpx;
		font-weight: 600;
		color: $color-accent;
	}

	.price-unit {
		font-size: 20rpx;
		color: $color-text-secondary;
		margin-bottom: 12rpx;
	}

	.book-btn {
		min-width: 120rpx;
		height: 64rpx;
		line-height: 64rpx;
		text-align: center;
		background: $color-primary;
		color: #fff;
		font-size: 26rpx;
		border-radius: 8rpx;
		padding: 0 20rpx;
	}
</style>
