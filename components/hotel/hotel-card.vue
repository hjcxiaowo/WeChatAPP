<template>
	<view class="card" hover-class="card-hover" @tap.stop="onTap">
		<view class="cover-wrap">
			<image
				v-if="item.cover"
				class="cover"
				:src="item.cover"
				mode="aspectFill"
				lazy-load
				@error="onCoverError"
			/>
		</view>
		<view class="info">
			<view class="name">{{ item.name }}</view>
			<view class="sub">{{ item.nameEn }}</view>
			<view v-if="item.tags && item.tags.length" class="tags">
				<text v-for="(t, i) in item.tags.slice(0, 3)" :key="i" class="tag">{{ t }}</text>
			</view>
			<view class="price-row">
				<text v-if="item.star" class="star">{{ item.star }}星</text>
				<template v-if="item.priceAvailable">
					<text class="currency">{{ item.currency || 'CNY' }}</text>
					<text class="price">{{ item.fromPrice }}</text>
					<text class="unit">起/晚</text>
				</template>
				<text v-else class="no-quote">{{ noQuoteText }}</text>
			</view>
		</view>
	</view>
</template>

<script>
	import { HOTEL_NO_QUOTE_TEXT } from '@/utils/hotelPrice'

	export default {
		props: {
			item: { type: Object, required: true }
		},
		data() {
			return { noQuoteText: HOTEL_NO_QUOTE_TEXT }
		},
		methods: {
			onTap() {
				this.$emit('click', this.item)
			},
			onCoverError() {
				if (this.item) this.item.cover = ''
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.card-hover {
		opacity: 0.92;
	}

	.card {
		display: flex;
		background: $color-card;
		border-radius: $radius-card;
		overflow: hidden;
		margin-bottom: $spacing-md;
		box-shadow: 0 4rpx 24rpx rgba(26, 58, 82, 0.06);
	}

	.cover-wrap {
		width: 240rpx;
		height: 220rpx;
		flex-shrink: 0;
		background: linear-gradient(145deg, #e8eaed 0%, #d5d9de 100%);
	}

	.cover {
		width: 100%;
		height: 100%;
	}

	.info {
		flex: 1;
		padding: 20rpx;
		min-width: 0;
	}

	.name {
		font-size: 32rpx;
		font-weight: 600;
		color: $color-text;
	}

	.sub {
		font-size: 24rpx;
		color: $color-text-secondary;
		margin-top: 8rpx;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 8rpx;
		margin-top: 12rpx;
	}

	.tag {
		font-size: 22rpx;
		color: $color-primary;
		background: rgba(26, 58, 82, 0.08);
		padding: 4rpx 12rpx;
		border-radius: 6rpx;
	}

	.price-row {
		margin-top: 16rpx;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 8rpx;
	}

	.star {
		font-size: 22rpx;
		color: $color-text-secondary;
		margin-right: 8rpx;
	}

	.currency {
		font-size: 24rpx;
		color: $color-accent;
		margin-right: 4rpx;
	}

	.price {
		font-size: 36rpx;
		font-weight: 600;
		color: $color-accent;
	}

	.no-quote {
		font-size: 28rpx;
		color: $color-text-secondary;
		font-weight: 500;
	}

	.unit {
		font-size: 24rpx;
		color: $color-text-secondary;
		margin-left: 4rpx;
	}
</style>
