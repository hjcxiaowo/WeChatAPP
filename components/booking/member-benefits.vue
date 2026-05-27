<template>
	<view class="benefits-wrap">
		<view class="head" @tap="expanded = !expanded">
			<view class="icons">
				<app-icon :src="ICONS.badgeVip" :size="32" />
				<app-icon :src="ICONS.badgeEco" :size="32" />
			</view>
			<view class="grid">
				<view v-for="(b, i) in displayList" :key="i" class="item">
					<app-icon class="ck" :src="ICONS.check" :size="22" />
					<text>{{ b }}</text>
				</view>
			</view>
			<arrow-icon :direction="expanded ? 'up' : 'down'" :size="22" />
		</view>
	</view>
</template>

<script>
	import { ICONS } from '@/config/icons'
	import AppIcon from '@/components/common/app-icon.vue'
	import ArrowIcon from '@/components/common/arrow-icon.vue'

	export default {
		components: { AppIcon, ArrowIcon },
		props: {
			list: { type: Array, default: () => [] }
		},
		data() {
			return { expanded: false, ICONS }
		},
		computed: {
			displayList() {
				const list = this.list && this.list.length ? this.list : []
				return this.expanded ? list : list.slice(0, 4)
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.benefits-wrap {
		margin: $spacing-md;
		padding: $spacing-md;
		background: #f3f4f6;
		border-radius: $radius-card;
	}

	.head {
		display: flex;
		align-items: flex-start;
		gap: 12rpx;
	}

	.icons {
		display: flex;
		gap: 8rpx;
		flex-shrink: 0;
	}

	.grid {
		flex: 1;
		display: flex;
		flex-wrap: wrap;
		gap: 12rpx 24rpx;
	}

	.item {
		font-size: 24rpx;
		color: $color-text;
		display: flex;
		align-items: center;
		gap: 6rpx;
	}

	.ck {
		color: $color-primary;
		font-size: 22rpx;
	}

	.arrow {
		font-size: 20rpx;
		color: $color-text-secondary;
		padding-top: 8rpx;
	}
</style>
