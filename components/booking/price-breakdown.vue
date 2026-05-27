<template>
	<view class="breakdown">
		<view v-for="(line, i) in lines" :key="i" class="line">
			<text class="label">{{ line.label }}</text>
			<text class="amount">{{ currency }} {{ formatAmount(line.amount) }}</text>
		</view>
		<view v-if="showTotal" class="line total">
			<text class="label">合计</text>
			<text class="amount highlight">{{ currency }} {{ formatAmount(total) }}</text>
		</view>
	</view>
</template>

<script>
	export default {
		props: {
			lines: { type: Array, default: () => [] },
			total: { type: [Number, String], default: 0 },
			currency: { type: String, default: 'CNY' },
			showTotal: { type: Boolean, default: true }
		},
		methods: {
			formatAmount(n) {
				const num = Number(n)
				if (Number.isNaN(num)) return n
				return num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.breakdown {
		margin-top: $spacing-md;
		padding-top: $spacing-md;
		border-top: 1rpx solid $color-border;
	}

	.line {
		display: flex;
		justify-content: space-between;
		padding: 10rpx 0;
		font-size: 28rpx;
	}

	.label {
		color: $color-text-secondary;
	}

	.amount {
		color: $color-text;
	}

	.total {
		margin-top: 8rpx;
		padding-top: 12rpx;
		border-top: 1rpx dashed $color-border;
		font-weight: 600;
	}

	.highlight {
		color: $color-accent;
		font-size: 32rpx;
	}
</style>
