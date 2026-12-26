<template>
  <VitePwaManifest />
  <NuxtLoadingIndicator />
  <v-app>
    <splash-screen :duration="7800" background="#ffffff" />
    <ClientOnly>
      <v-app-bar flat border="b" v-if="$route.meta.namepage">
        <template #prepend>
          <v-app-bar-nav-icon v-if="$route.meta.backmode">
            <NuxtLink :href="previousPath as string">
              <v-icon
                style="background-color: #d7f2ff"
                class="pa-4 rounded-xl"
                color="blue-dark"
                icon="mdi-chevron-left"
              />
            </NuxtLink>
          </v-app-bar-nav-icon>
          <v-app-bar-title class="font-weight-bold ml-2">{{ $route.meta.namepage }}</v-app-bar-title>
        </template>
      </v-app-bar>
    </ClientOnly>
    <NuxtPage />
    <ClientOnly>
      <the-header v-if="$route.meta.showHeader && auth.user.nome" />
    </ClientOnly>
  </v-app>
</template>

<script setup lang="ts">
import { useAuthStore } from "./stores/auth";

const auth = useAuthStore();
const router = useRouter();

const previousPath = computed(() => router.options.history.state.back as string | null);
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
