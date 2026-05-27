<template>
	<view class="page">
		<view class="content">
			<view class="h1">{{ appName }}用户服务协议</view>
			<view class="p">更新日期：2026年5月</view>
			<view class="p">欢迎使用{{ appName }}酒店预订服务。在使用本小程序前，请您仔细阅读本协议。</view>
			<view class="h2">一、服务说明</view>
			<view class="p">本平台提供酒店信息展示、在线预订及相关资讯服务。具体房态、价格以订单确认页及酒店实际安排为准。</view>
			<view class="h2">二、用户账号</view>
			<view class="p">您可通过微信授权登录使用本服务。您应妥善保管账号信息，对账号下的行为负责。</view>
			<view class="h2">三、预订与取消</view>
			<view class="p">预订成功以平台或酒店确认通知为准。取消、改期规则以所选价格计划及酒店政策为准。</view>
			<view class="h2">四、免责声明</view>
			<view class="p">因不可抗力、酒店方原因等导致的服务差异，平台将协助协调，但不承担超出法律规定范围的责任。</view>
			<view class="p muted">本页为演示文案，正式上线前请由法务提供正式版本。</view>
		</view>
	</view>
</template>

<script>
	import appConfig from '@/config/app'

	export default {
		data() {
			return { appName: appConfig.appName }
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.page {
		min-height: 100vh;
		background: $color-card;
	}

	.content {
		padding: $spacing-lg;
	}

	.h1 {
		font-size: 40rpx;
		font-weight: 600;
		color: $color-text;
		margin-bottom: $spacing-md;
	}

	.h2 {
		font-size: 32rpx;
		font-weight: 600;
		color: $color-text;
		margin: $spacing-lg 0 $spacing-md;
	}

	.p {
		font-size: 28rpx;
		line-height: 1.75;
		color: $color-text-secondary;
		margin-bottom: $spacing-md;
	}

	.muted {
		font-size: 24rpx;
		color: $color-text-secondary;
		margin-top: 48rpx;
	}
</style>
