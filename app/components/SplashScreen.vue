<template>
  <Transition name="splash-fade">
    <div
      v-if="visible"
      class="splash"
      :style="{ backgroundColor: background }"
      role="status"
      aria-label="Carregando"
    >
      <img
        ref="imgRef"
        :src="src"
        class="splash__img"
        decoding="async"
        fetchpriority="high"
      />
    </div>
  </Transition>
</template>

<script lang="ts" setup>
const props = withDefaults(
  defineProps<{
    src?: string;
    duration?: number;
    background?: string;
  }>(),
  {
    src: "/images/splash.gif",
    duration: 2500,
    background: "#ffffff",
  },
);

const hasSeen = useCookie<string | null>("splash_seen");
const visible = ref(!hasSeen.value);
const imgRef = ref<HTMLImageElement | null>(null);

function waitForLoad(img: HTMLImageElement | null, timeoutMs: number) {
  if (!img || img.complete) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const done = () => resolve();
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
    setTimeout(done, timeoutMs); // segurança: nunca prende o usuário na splash
  });
}

function finish() {
  visible.value = false;
  hasSeen.value = "1";
}

onMounted(async () => {
  if (!visible.value) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finish();
    return;
  }

  await waitForLoad(imgRef.value, 4000);
  await new Promise((resolve) => setTimeout(resolve, props.duration));
  finish();
});
</script>

<style scoped>
.splash {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: env(safe-area-inset-top) env(safe-area-inset-right)
    env(safe-area-inset-bottom) env(safe-area-inset-left);
}

.splash__img {
  width: 380px;
  height: auto;
}

.splash-fade-leave-active {
  transition: opacity 0.4s ease;
}

.splash-fade-leave-to {
  opacity: 0;
}
</style>