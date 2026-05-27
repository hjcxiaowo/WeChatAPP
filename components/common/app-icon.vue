<template>
	<image
		v-if="src"
		class="app-icon"
		:class="customClass"
		:src="src"
		:style="iconStyle"
		mode="aspectFit"
	/>
</template>

<script>
	export default {
		props: {
			src: { type: String, default: '' },
			size: { type: [Number, String], default: 36 },
			rotate: { type: String, default: '' },
			customClass: { type: String, default: '' }
		},
		computed: {
			iconStyle() {
				const n = Number(this.size) || 36
				const style = {
					width: `${n}rpx`,
					height: `${n}rpx`
				}
				if (this.rotate) {
					style.transform = `rotate(${this.rotate})`
				}
				return style
			}
		}
	}
</script>

<style scoped>
	.app-icon {
		flex-shrink: 0;
		vertical-align: middle;
	}
</style>
