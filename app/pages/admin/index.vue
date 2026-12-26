<template>
  <v-main class="menu-page" :class="{'position-fixed' : !mdAndUp }">
    <v-container class="menu-container">
      <client-only>
        <div class="text-center">
          <v-avatar size="72" color="#BCD4FF">
            <v-icon size="40" color="#0C3784">mdi-account-cog-outline</v-icon>
          </v-avatar>
          <h3 class="welcome-title mt-4">
            Bem-vindo(a) de volta, {{ auth.user.nome }}
          </h3>
        </div>
      </client-only>
      <section class="menu-actions">
        <v-btn
          class="w-100"
          color="#F8F8F8"
          size="large"
          text="Desconectar"
          prepend-icon="mdi-exit-to-app"
          to="/login"
          :loading="loader.isLoading"
          @click="logUserOut"
        />
        <p class="text-primary cursor-pointer" v-if="!loader.isLoading" @click="requestDelete">
          Excluir Conta
        </p>
        <nuxt-link to="/creditos">
          <p class="text-primary cursor-pointer" style="font-size: 12px;">
            Créditos
          </p>
        </nuxt-link>
      </section>
    </v-container>
    <delete-account
      v-if="showDelete"
      :show="showDelete"
      :user-id="user.id_usuario"
      @close="requestDelete"
    />
  </v-main>
</template>

<script setup lang="ts">
import { useAuthStore } from "~/stores/auth";
import { useDisplay } from "vuetify";
import { useLoaderStore } from "~/stores/loader";

const { mdAndUp } = useDisplay();
const auth = useAuthStore();
const loader = useLoaderStore();
const { user } = storeToRefs(auth);
const showDelete = ref(false);

definePageMeta({
  showHeader: true,
  requiresRole: "ROLE_ADMIN",
  namepage: 'Menu'
});

function logUserOut(): void {
  auth.logout();
}

function requestDelete(): void {
  showDelete.value = !showDelete.value;
}
</script>

<style scoped>
.menu-page {
  padding-bottom: 72px;
  width: 100%;
}

.menu-container {
  min-height: calc(100dvh - 64px - 72px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-self: center;
}

.welcome-title {
  color: #4b4b4b;
}

.menu-actions {
  display: flex;
  flex-direction: column;
  gap: 24px;
  text-align: center;
}

.menu-actions p {
  margin: 0;
}

@media (min-width: 960px) {
  .menu-container {
    justify-content: center;
    gap: 40px;
    max-width: 380px;
  }
}
</style>