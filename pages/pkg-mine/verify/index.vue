<template>
	<view class="page">
		<view class="status-card">
			<app-icon :src="ICONS.mineVerified" :size="80" />
			<text class="status-t">{{ verified ? '已实名认证' : '未实名认证' }}</text>
			<text class="status-d">{{ verified ? '您已完成实名认证' : '完成认证后可享受更多预订权益' }}</text>
		</view>

		<view v-if="!verified" class="form-card">
			<input v-model="realName" class="input" placeholder="真实姓名" />
			<input v-model="idNumber" class="input" placeholder="身份证号码" />
			<view class="btn" @tap="submit">提交认证</view>
		</view>
	</view>
</template>

<script>
	import { ICONS } from '@/config/icons'
	import { travelerProfileStore } from '@/store'
	import AppIcon from '@/components/common/app-icon.vue'

	export default {
		components: { AppIcon },
		data() {
			return {
				ICONS,
				verified: travelerProfileStore.state.verified,
				realName: '',
				idNumber: travelerProfileStore.state.idNumber || ''
			}
		},
		methods: {
			submit() {
				if (!this.realName.trim() || !this.idNumber.trim()) {
					uni.showToast({ title: '请填写姓名与证件号', icon: 'none' })
					return
				}
				travelerProfileStore.patch({
					verified: true,
					idNumber: this.idNumber.trim()
				})
				this.verified = true
				uni.showToast({ title: '认证成功（Mock）', icon: 'success' })
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.page {
		min-height: 100vh;
		background: $color-bg;
		padding: $spacing-md;
	}

	.status-card {
		background: $color-card;
		border-radius: $radius-card;
		padding: 64rpx $spacing-lg;
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
	}

	.status-t {
		font-size: 36rpx;
		font-weight: 600;
		margin-top: 24rpx;
	}

	.status-d {
		font-size: 26rpx;
		color: $color-text-secondary;
		margin-top: 12rpx;
	}

	.form-card {
		margin-top: $spacing-md;
		background: $color-card;
		border-radius: $radius-card;
		padding: $spacing-lg;
	}

	.input {
		height: 88rpx;
		border: 1rpx solid $color-border;
		border-radius: $radius-btn;
		padding: 0 20rpx;
		margin-bottom: 16rpx;
		font-size: 28rpx;
	}

	.btn {
		height: 88rpx;
		line-height: 88rpx;
		text-align: center;
		background: linear-gradient(90deg, #3eb8c4, #2aa8b8);
		color: #fff;
		font-size: 30rpx;
		border-radius: 44rpx;
		margin-top: 8rpx;
	}
</style>
