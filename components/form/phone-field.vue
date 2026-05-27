<template>
	<view class="phone-field">
		<picker mode="selector" :range="codeLabels" :value="codeIndex" @change="onCodeChange">
			<view class="code">
				<text>{{ countryCode }}</text>
				<arrow-icon direction="down" :size="22" />
			</view>
		</picker>
		<input
			class="input"
			:value="phone"
			type="number"
			:placeholder="placeholder"
			@input="onPhoneInput"
		/>
	</view>
</template>

<script>
	const CODES = ['+86', '+852', '+853', '+886', '+1']

	import ArrowIcon from '@/components/common/arrow-icon.vue'

	export default {
		components: { ArrowIcon },
		props: {
			countryCode: { type: String, default: '+86' },
			phone: { type: String, default: '' },
			placeholder: { type: String, default: '电话号码' }
		},
		emits: ['update:countryCode', 'update:phone'],
		computed: {
			codeLabels() {
				return CODES
			},
			codeIndex() {
				const i = CODES.indexOf(this.countryCode)
				return i >= 0 ? i : 0
			}
		},
		methods: {
			onCodeChange(e) {
				const i = Number(e.detail.value) || 0
				this.$emit('update:countryCode', CODES[i])
			},
			onPhoneInput(e) {
				this.$emit('update:phone', (e.detail && e.detail.value) || '')
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.phone-field {
		display: flex;
		align-items: center;
		border: 1rpx solid $color-border;
		border-radius: $radius-btn;
		overflow: hidden;
		background: $color-card;
	}

	.code {
		display: flex;
		align-items: center;
		gap: 6rpx;
		padding: 0 20rpx;
		height: 88rpx;
		font-size: 28rpx;
		color: $color-text;
		border-right: 1rpx solid $color-border;
		flex-shrink: 0;
	}

	.input {
		flex: 1;
		height: 88rpx;
		padding: 0 20rpx;
		font-size: 28rpx;
	}
</style>
