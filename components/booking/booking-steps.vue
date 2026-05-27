<template>
	<view class="steps">
		<view
			v-for="(label, index) in labels"
			:key="index"
			class="step"
			:class="{ active: index + 1 === current, done: index + 1 < current }"
		>
			<view class="dot">{{ index + 1 < current ? '✓' : index + 1 }}</view>
			<view class="name">{{ label }}</view>
		</view>
	</view>
</template>

<script>
	export default {
		props: {
			current: { type: Number, default: 1 },
			labels: {
				type: Array,
				default: () => ['入住人', '联系人', '支付', '完成']
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.steps {
		display: flex;
		justify-content: space-between;
		padding: $spacing-md $spacing-lg;
		background: $color-card;
		border-bottom: 1rpx solid $color-border;
	}

	.step {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		opacity: 0.45;
	}

	.step.active,
	.step.done {
		opacity: 1;
	}

	.dot {
		width: 44rpx;
		height: 44rpx;
		line-height: 44rpx;
		text-align: center;
		border-radius: 50%;
		font-size: 24rpx;
		background: $color-border;
		color: $color-text-secondary;
	}

	.step.active .dot {
		background: $color-primary;
		color: #fff;
	}

	.step.done .dot {
		background: $color-accent;
		color: #fff;
	}

	.name {
		margin-top: 8rpx;
		font-size: 22rpx;
		color: $color-text-secondary;
	}

	.step.active .name {
		color: $color-primary;
		font-weight: 500;
	}
</style>
