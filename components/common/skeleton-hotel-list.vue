<template>
	<view class="skeleton-list">
		<view v-for="n in count" :key="n" class="sk-card">
			<view class="sk-cover" />
			<view class="sk-body">
				<view class="sk-line long" />
				<view class="sk-line mid" />
				<view class="sk-line short" />
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		props: {
			count: { type: Number, default: 3 }
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.sk-card {
		display: flex;
		background: $color-card;
		border-radius: $radius-card;
		overflow: hidden;
		margin-bottom: $spacing-md;
	}

	.sk-cover {
		width: 240rpx;
		height: 220rpx;
		background: linear-gradient(90deg, #eceef0 25%, #f5f6f8 50%, #eceef0 75%);
		background-size: 200% 100%;
		animation: shimmer 1.2s infinite;
	}

	.sk-body {
		flex: 1;
		padding: 20rpx;
	}

	.sk-line {
		height: 28rpx;
		border-radius: 6rpx;
		margin-bottom: 16rpx;
		background: linear-gradient(90deg, #eceef0 25%, #f5f6f8 50%, #eceef0 75%);
		background-size: 200% 100%;
		animation: shimmer 1.2s infinite;
	}

	.long {
		width: 90%;
	}

	.mid {
		width: 70%;
	}

	.short {
		width: 45%;
		margin-bottom: 0;
	}

	@keyframes shimmer {
		0% {
			background-position: 100% 0;
		}
		100% {
			background-position: -100% 0;
		}
	}
</style>
