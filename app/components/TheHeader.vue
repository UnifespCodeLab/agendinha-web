<template>
  <div>
    <v-navigation-drawer
      v-if="mdAndUp"
      permanent
      width="240"
      class="side-nav"
    >
      <v-list nav density="comfortable" class="px-3">
        <v-list-item
          v-for="item in items"
          :key="item.value"
          :active="isActive(item.value)"
          color="primary"
          rounded="lg"
          class="mb-1"
          @click="go(item.value)"
        >
          <template #prepend>
            <v-badge
              v-if="item.badge && totalNotifications > 0"
              color="#a30052"
              :content="totalNotifications > 9 ? '+9' : totalNotifications"
            >
              <v-icon :icon="item.icon" />
            </v-badge>
            <v-icon v-else :icon="item.icon" />
          </template>
          <v-list-item-title>{{ item.label }}</v-list-item-title>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>
    <v-container
      v-else
      class="fix-header pa-0 position-fixed bottom-0 left-0 right-0 bg-white d-flex justify-center"
    >
      <v-tabs
        v-model="currentTab"
        class="header-tabs"
        grow
        @update:model-value="go"
      >
        <v-tab v-for="item in items" :key="item.value" :value="item.value">
          <div class="custom-tab">
            <v-icon
              size="24"
              :icon="item.badge && totalNotifications > 0 ? 'mdi-bell-ring-outline' : item.icon"
            />
            <template v-if="item.badge && totalNotifications > 0">
              <span class="number-indicator">
                {{ totalNotifications > 9 ? "+9" : totalNotifications }}
              </span>
            </template>
            <p>{{ item.label }}</p>
          </div>
        </v-tab>
      </v-tabs>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { useDisplay } from "vuetify";
import { useAuthStore } from "~/stores/auth";

type NavItem = { value: string; label: string; icon: string; badge?: boolean };

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();
const { mdAndUp } = useDisplay();

const totalNotifications = ref(auth.notReadNotifications);
watch(
  () => auth.notReadNotifications,
  (value) => (totalNotifications.value = value),
);

usePolling(() => {
  if (!auth.user?.id_usuario || auth.user.role === "ROLE_ADMIN") return;
  auth.refreshNotifications();
}, 10_000);

const adminItems: NavItem[] = [
  { value: "/admin", label: "Menu", icon: "mdi-home-outline" },
  { value: "/admin/agendamento", label: "Agendamentos", icon: "mdi-calendar-outline" },
  { value: "/admin/notificacao", label: "Notificações", icon: "mdi-bell-outline" },
  { value: "/admin/usuario", label: "Usuários", icon: "mdi-account-outline" },
];

const userItems: NavItem[] = [
  { value: "/agendamentos", label: "Início", icon: "mdi-home-outline" },
  { value: "/contatos", label: "Contatos", icon: "mdi-phone-outline" },
  { value: "/notificacoes", label: "Notificações", icon: "mdi-bell-outline", badge: true },
  { value: "/perfil", label: "Perfil", icon: "mdi-account-outline" },
];

const items = computed(() =>
  auth.user?.role === "ROLE_ADMIN" ? adminItems : userItems,
);

const currentTab = ref(route.path);
watch(
  () => route.path,
  (path) => (currentTab.value = path),
);

function isActive(value: string): boolean {
  if (value === "/agendamentos" || value === "/admin") return route.path === value;
  return route.path === value || route.path.startsWith(`${value}/`);
}

function go(value: unknown) {
  if (typeof value !== "string") return;
  if (value === "/notificacoes") totalNotifications.value = 0;
  if (route.path !== value) router.push(value);
}
</script>

<style scoped>
.side-nav {
  border-right: 1px solid #e0e0e0;
}

.side-nav__title {
  padding: 20px 24px 12px;
  font-size: 1.25rem;
  font-weight: 700;
}

.fix-header {
  max-width: 100% !important;
  border-top: 1px solid #e0e0e0;
  z-index: 10;
}

.header-tabs {
  width: 100%;
  max-width: 560px;
}

.custom-tab {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-transform: none;
}

.number-indicator {
  position: absolute;
  left: 50%;
  margin-left: 6px;
  top: -4px;
  background-color: #a30052;
  padding: 2px 5px;
  border-radius: 20px;
  color: #fff;
  font-size: 11px;
  z-index: 2;
}

@media (max-width: 450px) {
  .custom-tab p {
    font-size: 10px;
  }
}
</style>