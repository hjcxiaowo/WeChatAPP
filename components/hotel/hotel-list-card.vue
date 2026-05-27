<template>
	<view class="lux-card" hover-class="hover" @tap.stop="onTap">
		<view class="cover" :style="{ background: coverBg }">
			<image v-if="item.cover" class="cover-img" :src="item.cover" mode="aspectFill" lazy-load />
			<app-icon v-if="item.hasVideo" class="play" :src="ICONS.play" :size="72" />
			<view class="cover-top">
				<app-icon :src="ICONS.badgeVip" :size="32" />
				<app-icon :src="ICONS.badgeEco" :size="32" />
			</view>
			<image
				v-if="item.brandLogo"
				class="brand-img"
				:src="item.brandLogo"
				mode="aspectFit"
			/>
			<view v-else-if="item.brand" class="brand-text">{{ item.brand }}</view>
			<view v-if="overlayTags.length" class="tag-row">
				<view
					v-for="(t, i) in overlayTags"
					:key="i"
					class="otag"
					:class="{ primary: i === 0 }"
				>
					<app-icon v-if="i === 0" :src="ICONS.tagCar" :size="24" custom-class="otag-ic" />
					<text>{{ t }}</text>
				</view>
			</view>
		</view>
		<view class="body">
			<view class="names">
				<view>
					<view class="cn">{{ item.name }}</view>
					<view class="en">{{ item.nameEn }}</view>
				</view>
				<view class="price-col">
					<template v-if="item.priceAvailable">
						<text class="cur">{{ item.currency || 'CNY' }}</text>
						<text class="amt">{{ formatPrice(item.fromPrice) }}</text>
						<text class="unit">起/晚</text>
					</template>
					<text v-else class="no-quote">{{ noQuoteText }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { hotelCoverGradient } from '@/config/assets'
	import { ICONS } from '@/config/icons'
	import { formatPrice } from '@/utils/displayDate'
	import { HOTEL_NO_QUOTE_TEXT } from '@/utils/hotelPrice'
	import AppIcon from '@/components/common/app-icon.vue'

	export default {
		components: { AppIcon },
		props: {
			item: { type: Object, required: true }
		},
		computed: {
			coverBg() {
				return hotelCoverGradient(this.item.id)
			},
			overlayTags() {
				return this.item.overlayTags || (this.item.tags || []).slice(0, 4)
			}
		},
		data() {
			return { ICONS, noQuoteText: HOTEL_NO_QUOTE_TEXT }
		},
		methods: {
			formatPrice,
			onTap() {
				this.$emit('click', this.item)
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.lux-card {
		margin: 0 $spacing-lg $spacing-lg;
		border-radius: $radius-card;
		overflow: hidden;
		background: $color-card;
		box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.06);
	}

	.hover {
		opacity: 0.96;
	}

	.cover {
		position: relative;
		height: 360rpx;
	}

	.cover-img {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
	}

	.play {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
	}

	.cover-top {
		position: absolute;
		left: 16rpx;
		top: 16rpx;
		display: flex;
		gap: 8rpx;
		font-size: 28rpx;
	}

	.brand-img {
		position: absolute;
		left: 20rpx;
		bottom: 72rpx;
		width: 200rpx;
		height: 56rpx;
	}

	.brand-text {
		position: absolute;
		left: 20rpx;
		bottom: 72rpx;
		color: #fff;
		font-size: 36rpx;
		font-weight: 300;
		letter-spacing: 2rpx;
		text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.4);
	}

	.tag-row {
		position: absolute;
		left: 16rpx;
		right: 16rpx;
		bottom: 16rpx;
		display: flex;
		flex-wrap: wrap;
		gap: 8rpx;
	}

	.otag {
		display: inline-flex;
		align-items: center;
		gap: 6rpx;
		font-size: 22rpx;
		padding: 6rpx 14rpx;
		border-radius: 6rpx;
		background: rgba(255, 255, 255, 0.92);
		color: $color-text;
	}

	.cover-top {
		display: flex;
		gap: 8rpx;
	}

	.otag.primary {
		background: rgba(60, 48, 36, 0.88);
		color: #fff;
	}

	.body {
		padding: 20rpx $spacing-md;
	}

	.names {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 16rpx;
	}

	.cn {
		font-size: 32rpx;
		font-weight: 600;
		color: $color-text;
	}

	.en {
		margin-top: 6rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
	}

	.price-col {
		text-align: right;
		flex-shrink: 0;
	}

	.cur {
		font-size: 24rpx;
		color: $color-text;
		margin-right: 4rpx;
	}

	.amt {
		font-size: 36rpx;
		font-weight: 600;
		color: $color-text;
	}

	.unit {
		display: block;
		font-size: 22rpx;
		color: $color-text-secondary;
	}

	.no-quote {
		font-size: 28rpx;
		color: $color-text-secondary;
		font-weight: 500;
	}
</style>
