<template>
  <v-container class="page-container">
    <v-app-bar elevation="0" color="transparent">
      <template #prepend>
        <v-app-bar-nav-icon @click="voltar">
          <v-icon
            style="background-color: #d7f2ff"
            class="pa-4 rounded-xl"
            color="blue-dark"
            icon="mdi-chevron-left"
          />
        </v-app-bar-nav-icon>
        <v-app-bar-title class="font-weight-bold ml-2">
          {{ titulo }}
        </v-app-bar-title>
      </template>
    </v-app-bar>

    <v-main>
      <article class="doc-card">
        <h2 class="font-weight-bold mb-1">{{ titulo }}</h2>
        <p class="text-body-2 text-medium-emphasis mb-6">
          Última atualização: {{ ULTIMA_ATUALIZACAO }}
        </p>

        <section v-for="secao in secoes" :key="secao.titulo" class="mb-6">
          <h3 class="text-h6 font-weight-bold mb-2">{{ secao.titulo }}</h3>
          <p v-for="p in secao.paragrafos" :key="p" class="mb-2">{{ p }}</p>
          <ul v-if="secao.itens" class="pl-6 mb-2">
            <li v-for="item in secao.itens" :key="item" class="mb-1">
              {{ item }}
            </li>
          </ul>
        </section>
      </article>

      <div class="d-flex flex-column align-center ga-2 mt-6">
        <v-btn
          color="primary"
          :block="xs"
          :size="mdAndUp ? 'x-large' : 'large'"
          @click="voltar"
        >
          Entendi
        </v-btn>
        <v-btn
          v-if="outroLink"
          :to="outroLink.to"
          variant="text"
          class="text-blue-dark"
        >
          {{ outroLink.label }}
        </v-btn>
      </div>
    </v-main>
  </v-container>
</template>

<script lang="ts" setup>
import { useDisplay } from "vuetify";
import type { LegalSection } from "~/utils/legalInfo";

defineProps<{
  titulo: string;
  secoes: LegalSection[];
  outroLink?: { to: string; label: string };
}>();

const { xs, mdAndUp } = useDisplay();
const router = useRouter();

function voltar(): void {
  if (import.meta.client && window.history.length > 1) router.back();
  else navigateTo("/");
}
</script>

<style scoped>
.page-container {
  max-width: 720px;
  padding-top: 16px;
  padding-bottom: 48px;
}

.doc-card {
  background-color: #ecedf4;
  border-radius: 15px;
  padding: 24px;
  line-height: 1.6;
}

@media (min-width: 960px) {
  .doc-card {
    padding: 32px;
  }
}
</style>