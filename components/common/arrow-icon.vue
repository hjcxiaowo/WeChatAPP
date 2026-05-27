<template>
	<app-icon :src="ICONS.arrow" :size="size" :rotate="deg" :custom-class="customClass" />
</template>

<script>
	import { ICONS, ARROW_ROTATE } from '@/config/icons'
	import AppIcon from '@/components/common/app-icon.vue'

	export default {
		components: { AppIcon },
		props: {
			/** right | left | up | down，基于 arrow.svg 默认朝左旋转 */
			direction: { type: String, default: 'right' },
			size: { type: [Number, String], default: 28 },
			customClass: { type: String, default: '' }
		},
		computed: {
			ICONS() {
				return ICONS
			},
			deg() {
				return ARROW_ROTATE[this.direction] || ARROW_ROTATE.right
			}
		}
	}
</script>
