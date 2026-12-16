<template>
  <v-dialog v-model="open" max-width="400" persistent>
    <v-card rounded="xl" class="pa-4 text-center">
      <v-icon size="48" color="primary" class="mb-2">mdi-bell-ring-outline</v-icon>
      <v-card-title class="text-wrap">Ativar notificações?</v-card-title>
      <v-card-text>
        Receba lembretes dos seus compromissos e avisos importantes,
        mesmo com o app fechado.
      </v-card-text>
      <v-card-actions class="flex-column ga-2">
        <v-btn block color="primary" :loading="loading" @click="aceitar">
          Ativar notificações
        </v-btn>
        <v-btn block variant="text" @click="recusar">Agora não</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useAuthStore } from "~/stores/auth";

const REASK_AFTER_DAYS = 7;

const auth = useAuthStore();
const { supported, syncSubscription, enable, savePreferences } = usePushNotifications(auth.user!.id_usuario);
const { $toast } = useNuxtApp();
const toast = $toast as any;

const open = ref(false);
const loading = ref(false);

const prefsKey = () => `notif-prefs:${auth.user?.id_usuario}`;
const storageKey = () => `push-prompt:${auth.user?.id_usuario}`;

function temPrefsSalvas() {
  return !!localStorage.getItem(prefsKey());
}

async function aplicarPadrao() {  
  const prefs = { enabled: true, appointments: true, aparte: true };
  localStorage.setItem(prefsKey(), JSON.stringify(prefs));
  await savePreferences({ appointments: true, aparte: true });
}

function foiDispensadoRecentemente() {
  const salvo = localStorage.getItem(storageKey());
  if (!salvo) return false;
  const dias = (Date.now() - Number(salvo)) / 86_400_000;
  return dias < REASK_AFTER_DAYS;
}

onMounted(async () => {
  if (!supported()) return;

  if (Notification.permission === "granted") {
    try {
      await syncSubscription();
      if (!temPrefsSalvas()) await aplicarPadrao();
    } catch (e) {
      console.warn(e);
    }
    return;
  }

  if (Notification.permission === "default" && !foiDispensadoRecentemente()) {
    open.value = true;
  }
});

async function aceitar() {
  loading.value = true;
  try {
    const ok = await enable();
    if (ok) {
      await aplicarPadrao();
      toast.success("Notificações ativadas.");
    } else {
      toast.error("Permissão não concedida.");
    }
  } catch (e: any) {
    console.error(e);
    toast.error(e?.message || "Não foi possível ativar as notificações.");
  } finally {
    loading.value = false;
    open.value = false;
  }
}

function recusar() {
  localStorage.setItem(storageKey(), String(Date.now()));
  open.value = false;
}
</script>