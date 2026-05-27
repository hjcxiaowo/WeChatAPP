<template>
	<view class="page">
		<view class="card">
			<view class="title">入住人信息</view>
			<view class="name-row">
				<input v-model="lastName" class="input half" placeholder="姓(拼音)" />
				<input v-model="firstName" class="input half" placeholder="名(拼音)" />
			</view>
			<view class="gender-row">
				<view class="gopt" :class="{ on: gender === '男' }" @tap="gender = '男'">男</view>
				<view class="gopt" :class="{ on: gender === '女' }" @tap="gender = '女'">女</view>
			</view>
		</view>

		<view class="card">
			<view class="title">联系信息</view>
			<phone-field v-model:country-code="countryCode" v-model:phone="phone" />
			<input v-model="email" class="input" placeholder="邮箱（选填）" />
		</view>

		<view class="card">
			<view class="title">证件信息（选填）</view>
			<input v-model="idNumber" class="input" placeholder="证件号码" />
		</view>

		<view class="tip">保存后将用于下次预订自动填充</view>
		<view class="btn-save" @tap="save">保存</view>
	</view>
</template>

<script>
	import { travelerProfileStore, bookingDraftStore } from '@/store'
	import PhoneField from '@/components/form/phone-field.vue'

	export default {
		components: { PhoneField },
		data() {
			const p = travelerProfileStore.state
			const g = bookingDraftStore.state.guest
			const c = bookingDraftStore.state.contact
			return {
				lastName: p.lastName || g.lastName || '',
				firstName: p.firstName || g.firstName || '',
				gender: p.gender || g.gender || '',
				countryCode: p.countryCode || c.countryCode || '+86',
				phone: p.phone || c.phone || '',
				email: p.email || c.email || '',
				idNumber: p.idNumber || ''
			}
		},
		methods: {
			save() {
				travelerProfileStore.patch({
					lastName: this.lastName.trim(),
					firstName: this.firstName.trim(),
					gender: this.gender,
					countryCode: this.countryCode,
					phone: this.phone.trim(),
					email: this.email.trim(),
					idNumber: this.idNumber.trim()
				})
				bookingDraftStore.patch({
					guest: {
						...bookingDraftStore.state.guest,
						lastName: this.lastName.trim(),
						firstName: this.firstName.trim(),
						gender: this.gender,
						name: `${this.lastName}${this.firstName}`.trim()
					},
					contact: {
						...bookingDraftStore.state.contact,
						countryCode: this.countryCode,
						phone: this.phone.trim(),
						email: this.email.trim()
					}
				})
				uni.showToast({ title: '已保存', icon: 'success' })
				setTimeout(() => uni.navigateBack(), 500)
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
		padding-bottom: 48rpx;
	}

	.card {
		background: $color-card;
		border-radius: $radius-card;
		padding: $spacing-lg;
		margin-bottom: $spacing-md;
	}

	.title {
		font-size: 30rpx;
		font-weight: 600;
		margin-bottom: $spacing-md;
	}

	.name-row {
		display: flex;
		gap: 16rpx;
	}

	.input {
		height: 88rpx;
		border: 1rpx solid $color-border;
		border-radius: $radius-btn;
		padding: 0 20rpx;
		margin-bottom: 16rpx;
		font-size: 28rpx;
		box-sizing: border-box;
	}

	.half {
		flex: 1;
	}

	.gender-row {
		display: flex;
		gap: 16rpx;
	}

	.gopt {
		flex: 1;
		text-align: center;
		padding: 20rpx;
		border: 1rpx solid $color-border;
		border-radius: $radius-btn;
		font-size: 28rpx;
	}

	.gopt.on {
		border-color: $color-primary;
		color: $color-primary;
		background: rgba(26, 58, 82, 0.06);
	}

	.tip {
		font-size: 24rpx;
		color: $color-text-secondary;
		text-align: center;
		margin: 24rpx 0;
	}

	.btn-save {
		height: 88rpx;
		line-height: 88rpx;
		text-align: center;
		background: linear-gradient(90deg, #3eb8c4, #2aa8b8);
		color: #fff;
		font-size: 32rpx;
		font-weight: 600;
		border-radius: 44rpx;
	}
</style>
