<template>
	<view v-if="visible" class="countdown" :class="{ urgent: remainSeconds <= 60 }">
		<text class="lbl">支付剩余</text>
		<text class="time">{{ displayTime }}</text>
	</view>
</template>

<script>
	import {
		formatCountdown,
		getCountdownRemain
	} from '@/utils/preOrderExpire'

	export default {
		props: {
			expireAt: { type: String, default: '' },
			expireSeconds: { type: Number, default: 0 },
			/** 支付中等场景暂停倒计时，避免误触发 expired */
			paused: { type: Boolean, default: false }
		},
		emits: ['expired', 'tick'],
		data() {
			return {
				remainSeconds: 0,
				_timer: null
			}
		},
		computed: {
			visible() {
				return this.remainSeconds > 0
			},
			displayTime() {
				return formatCountdown(this.remainSeconds)
			}
		},
		watch: {
			expireAt() {
				this.restart()
			},
			expireSeconds() {
				this.restart()
			},
			paused(val) {
				if (val) {
					this.clearTimer()
				} else {
					this.restart()
				}
			}
		},
		mounted() {
			this.restart()
		},
		beforeUnmount() {
			this.clearTimer()
		},
		methods: {
			clearTimer() {
				if (this._timer) {
					clearInterval(this._timer)
					this._timer = null
				}
			},
			tick() {
				if (this.paused) return
				const remain = getCountdownRemain(this.expireAt, this.expireSeconds)
				if (remain < 0) {
					this.remainSeconds = 0
					this.clearTimer()
					return
				}
				this.remainSeconds = remain
				this.$emit('tick', remain)
				if (remain <= 0) {
					this.clearTimer()
					this.$emit('expired')
				}
			},
			restart() {
				this.clearTimer()
				if (this.paused) return
				this.tick()
				if (this.remainSeconds > 0) {
					this._timer = setInterval(() => this.tick(), 1000)
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.countdown {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12rpx;
		margin: $spacing-md;
		padding: 16rpx 24rpx;
		background: #fff8e6;
		border-radius: 12rpx;
	}

	.countdown.urgent {
		background: #ffe8e8;
	}

	.lbl {
		font-size: 26rpx;
		color: #8a6d3b;
	}

	.urgent .lbl {
		color: #c45c26;
	}

	.time {
		font-size: 32rpx;
		font-weight: 700;
		color: #c45c26;
		font-variant-numeric: tabular-nums;
	}
</style>
