<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'

/** 旧转发卡片还指向这里，转到独立的细胞结构分包。 */
onLoad((query) => {
  const parts = Object.entries(query || {})
    .filter(([, value]) => typeof value === 'string')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value as string)}`)
  const suffix = parts.length ? `?${parts.join('&')}` : ''
  uni.redirectTo({ url: `/subcell/index${suffix}` })
})
</script>

<template>
  <view />
</template>
