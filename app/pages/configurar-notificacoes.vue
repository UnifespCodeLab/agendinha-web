<template>
  <v-container class="pa-2 h-100 position-fixed">
    <v-app-bar>
      <template #prepend>
        <v-app-bar-nav-icon>
          <NuxtLink href="/perfil">
            <v-icon
              style="background-color: #d7f2ff"
              class="pa-4 rounded-xl"
              color="blue-dark"
              icon="mdi-chevron-left"
            />
          </NuxtLink>
        </v-app-bar-nav-icon>
        <v-app-bar-title class="font-weight-bold ml-2">Notificações</v-app-bar-title>
      </template>
    </v-app-bar>

    <v-main>
      <v-row class="d-flex pa-4 justify-space-between">
        <p class="mt-4">Receber Notificações</p>
        <v-switch
          :model-value="prefs.enabled"
          :loading="busy"
          :disabled="busy"
          inset
          @update:model-value="toggleMaster"
        />
      </v-row>

      <v-container v-if="prefs.enabled" class="notification-card">
        <v-row class="d-flex justify-space-between mb-2">
          <p class="mt-2">Consultas e/ou Exames</p>
          <v-switch
            v-model="prefs.appointments"
            class="ma-0 pa-0"
            inset
            density="compact"
            hide-details
          />
        </v-row>
        <v-row class="d-flex justify-space-between">
          <p class="mt-2">Informações sobre a APARTE</p>
          <v-switch
            v-model="prefs.aparte"
            class="ma-0 pa-0"
            inset
            density="compact"
            hide-details
          />
        </v-row>
      </v-container>
    </v-main>
  </v-container>
</template>

<script setup lang="ts">
import { useAuthStore } from "~/stores/auth";

definePageMeta({ requiresRole: "ROLE_USER" });

const auth = useAuthStore();
const { supported, enable, disable, savePreferences } = usePushNotifications(auth.user!.id_usuario);
let timer: ReturnType<typeof setTimeout> | null = null;
const { $toast } = useNuxtApp();
const toast = $toast as any;

const busy = ref(false);
const loaded = ref(false);

const prefs = reactive({
  enabled: false,
  appointments: false,
  aparte: false,
});

const storageKey = () => `notif-prefs:${auth.user?.id_usuario}`;

onMounted(() => {
  try {
    const salvo = localStorage.getItem(storageKey());
    if (salvo) Object.assign(prefs, JSON.parse(salvo));
  } catch (e) {
    console.warn("Preferências inválidas", e);
  }

  if (prefs.enabled && supported() && Notification.permission !== "granted") {
    prefs.enabled = false;
  }

  loaded.value = true;
});

watch(
  prefs,
  (valor) => {
    if (!loaded.value) return;
    localStorage.setItem(storageKey(), JSON.stringify(valor));

    if (!valor.enabled) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(async () => {
      try {
        await savePreferences({ appointments: valor.appointments, aparte: valor.aparte });
      } catch (e) {
        console.warn("Falha ao salvar preferências", e);
        toast.error("Não foi possível salvar suas preferências.");
      }
    }, 400);
  },
  { deep: true },
);

async function toggleMaster(ligar: boolean | null) {
  busy.value = true;
  try {
    if (ligar) {
      if (!supported()) {
        toast.error("Seu navegador não suporta notificações.");
        return;
      }
      if (Notification.permission === "denied") {
        toast.error("Notificações bloqueadas. Libere nas configurações do navegador.");
        return;
      }
      const ok = await enable();
      if (!ok) {
        toast.error("Permissão não concedida.");
        return;
      }
      prefs.enabled = true;
      if (!prefs.appointments && !prefs.aparte) {
        prefs.appointments = true;
        prefs.aparte = true;
      }
      await savePreferences({ appointments: prefs.appointments, aparte: prefs.aparte });
    } else {
      await disable();
      prefs.enabled = false;
    }
  } catch (e) {
    console.error(e);
    toast.error("Não foi possível alterar as notificações.");
  } finally {
    busy.value = false;
  }
}
</script>

<style scoped>
.notification-card {
  background-color: #ecedf4;
  border-radius: 15px;
  padding: 25px;
}
</style>