<template>
  <VitePwaManifest />
  <NuxtLoadingIndicator />
  <v-progress-circular v-if="loader.isLoading" class="loading" indeterminate />
  <v-app :class="{ 'overlay-loading': loader.isLoading }">
    <splash-screen :duration="7800" background="#ffffff" />
    <ClientOnly>
      <v-app-bar flat border="b" v-if="$route.meta.namepage">
        <template #prepend>
          <v-app-bar-title class="font-weight-bold ml-2">{{ $route.meta.namepage }}</v-app-bar-title>
        </template>
      </v-app-bar>
    </ClientOnly>
    <NuxtPage />
    <ClientOnly>
      <the-header v-if="$route.meta.showHeader" />
    </ClientOnly>
  </v-app>
</template>

<script setup lang="ts">
import { useLoaderStore } from "./stores/loader";

const loader = useLoaderStore();

useSeoMeta({
  title: "Agendinha",
});
</script>

<style>
.generic-card.v-overlay__content {
  background: transparent !important;
  box-shadow: none !important;
}
.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.2s;
}
.slide-left-enter-from {
  opacity: 0;
  transform: translate(50px, 0);
}
.slide-left-leave-to {
  opacity: 0;
  transform: translate(-50px, 0);
}
.slide-right-enter-from {
  opacity: 0;
  transform: translate(-50px, 0);
}
.slide-right-leave-to {
  opacity: 0;
  transform: translate(50px, 0);
}
.overlay-loading {
  filter: blur(5px);
  opacity: 50%;
  pointer-events: none;
}
.loading {
  position: absolute;
  top: 50%;
  left: 48%;
}
</style>
