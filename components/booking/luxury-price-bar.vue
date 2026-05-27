<template>
	<view class="bar safe-bottom">
		<view class="left" @tap="toggleDetail">
			<view class="price-line">
				<text class="currency">{{ currency }}</text>
				<text class="amount">{{ displayPrice }}</text>
				<arrow-icon
					v-if="showExpand"
					:direction="detailOpen ? 'up' : 'down'"
					:size="24"
				/>
			</view>
		</view>
		<view class="btn" :class="{ disabled }" @tap.stop="onAction">{{ buttonText }}</view>
		<view v-if="detailOpen && lines.length" class="detail-panel" @tap.stop>
			<view v-for="(line, i) in lines" :key="i" class="line">
				<text>{{ line.label }}</text>
				<text>{{ line.amount }}</text>
			</view>
		</view>
	</view>
</template>

<script>
	import { formatPrice } from '@/utils/displayDate'
	import ArrowIcon from '@/components/common/arrow-icon.vue'

	export default {
		components: { ArrowIcon },
		props: {
			price: { type: [Number, String], default: 0 },
			currency: { type: String, default: 'CNY' },
			buttonText: { type: String, default: '提交' },
			disabled: { type: Boolean, default: false },
			lines: { type: Array, default: () => [] },
			showExpand: { type: Boolean, default: true }
		},
		data() {
			return { detailOpen: false }
		},
		computed: {
			displayPrice() {
				return formatPrice(this.price)
			}
		},
		methods: {
			toggleDetail() {
				if (!this.showExpand || !this.lines.length) return
				this.detailOpen = !this.detailOpen
			},
			onAction() {
				if (this.disabled) return
				this.$emit('action')
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.bar {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20rpx $spacing-lg;
		background: $color-card;
		border-top: 1rpx solid $color-border;
		z-index: 100;
	}

	.safe-bottom {
		padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
	}

	.currency {
		font-size: 26rpx;
		margin-right: 6rpx;
	}

	.amount {
		font-size: 40rpx;
		font-weight: 600;
		color: $color-text;
	}

	.arrow {
		margin-left: 8rpx;
		font-size: 22rpx;
		color: $color-text-secondary;
	}

	.btn {
		min-width: 200rpx;
		height: 88rpx;
		line-height: 88rpx;
		text-align: center;
		background: #1a1a1b;
		color: #fff;
		font-size: 32rpx;
		border-radius: 8rpx;
		padding: 0 48rpx;
	}

	.btn.disabled {
		opacity: 0.45;
	}

	.detail-panel {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 100%;
		background: $color-card;
		border-top: 1rpx solid $color-border;
		padding: $spacing-md $spacing-lg;
		box-shadow: 0 -8rpx 24rpx rgba(0, 0, 0, 0.08);
	}

	.line {
		display: flex;
		justify-content: space-between;
		font-size: 26rpx;
		padding: 8rpx 0;
		color: $color-text-secondary;
	}
</style>
