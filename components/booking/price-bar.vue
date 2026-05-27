<template>
	<view class="bar safe-bottom">
		<view class="left">
			<view v-if="label" class="label">{{ label }}</view>
			<view class="price-line">
				<text class="currency">{{ currency }}</text>
				<text class="amount">{{ displayPrice }}</text>
				<text v-if="suffix" class="suffix">{{ suffix }}</text>
			</view>
		</view>
		<view class="btn" :class="{ disabled }" @tap.stop="onAction">{{ buttonText }}</view>
	</view>
</template>

<script>
	export default {
		props: {
			label: { type: String, default: '' },
			price: { type: [Number, String], default: 0 },
			currency: { type: String, default: 'CNY' },
			suffix: { type: String, default: '' },
			buttonText: { type: String, default: '下一步' },
			disabled: { type: Boolean, default: false }
		},
		computed: {
			displayPrice() {
				const n = Number(this.price)
				if (Number.isNaN(n)) return this.price
				return n.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
			}
		},
		methods: {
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
		box-shadow: 0 -8rpx 32rpx rgba(0, 0, 0, 0.06);
		z-index: 100;
	}

	.safe-bottom {
		padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
	}

	.label {
		font-size: 24rpx;
		color: $color-text-secondary;
	}

	.price-line {
		margin-top: 4rpx;
	}

	.currency {
		font-size: 24rpx;
		color: $color-accent;
		margin-right: 6rpx;
	}

	.amount {
		font-size: 40rpx;
		font-weight: 600;
		color: $color-accent;
	}

	.suffix {
		font-size: 24rpx;
		color: $color-text-secondary;
		margin-left: 8rpx;
	}

	.btn {
		min-width: 220rpx;
		height: 80rpx;
		line-height: 80rpx;
		text-align: center;
		background: $color-primary;
		color: #fff;
		font-size: 30rpx;
		border-radius: $radius-btn;
		padding: 0 32rpx;
	}

	.btn.disabled {
		opacity: 0.45;
	}
</style>
