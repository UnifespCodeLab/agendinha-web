<template>
  <v-container class="position-fixed h-100">
    <v-main>
      <p class="text-h6 mb-2">Dados pessoais</p>
      <v-text-field
        v-model="user.nome"
        prepend-inner-icon="mdi-account-outline"
        label="Nome do(a) responsável"
      />
      <p class="text-h6 mb-2">Dados de acesso</p>
      <v-text-field
        v-model="user.email"
        prepend-inner-icon="mdi-email-outline"
        label="E-mail"
      />
      <v-btn class="w-100 mb-5" @click="update">Atualizar</v-btn>
      <v-btn
        class="w-100"
        color="#F8F8F8"
        text="Alterar senha"
        prepend-icon="mdi-pencil-outline"
        to="/alterar-senha"
      />
    </v-main>
  </v-container>
</template>

<script lang="ts">
import type UserUpdate from "~/types/userUpdate";
import { useAuthStore } from "~/stores/auth";
import { useLoaderStore } from "~/stores/loader";

export default defineComponent({
  name: "UpdateProfile",
  setup() {
    definePageMeta({ namepage: "Alterar dados", backmode: true, requiresRole: "ROLE_USER" });
  },
  data() {
    return {
      user: {
        nome: "",
        email: "",
      },
      auth: storeToRefs(useAuthStore()),
      loader: useLoaderStore(),
      toast: useNuxtApp().$toast as any,
    };
  },
  mounted() {
    this.user.nome = this.auth.user.nome;
    this.user.email = this.auth.user.email;
  },
  methods: {
    async update() {
      const testName = /^\p{L}+(?:[ '-]\p{L}+)*$/u;
      const nome = this.user.nome.trim().replace(/\s+/g, " ");

      if (!testName.test(nome)) {
        this.toast.error("Nome inválido.");
        return;
      }

      this.loader.startLoading();

      const userUpdate: UserUpdate = {
        nome,
        email: this.user.email,
      };

      try {
        const { $api } = useNuxtApp();
        const token = useCookie("token");
        await $api("/usuarios/update", {
          method: "PUT",
          headers: { Authorization: `Bearer ${token.value}` },
          body: userUpdate,
        });

        this.toast.success("Alteração feita com sucesso.");
        this.$router.push("/perfil");
      } catch (error) {
        console.error(error);
        this.toast.error("Erro ao editar dados.");
      } finally {
        this.loader.endLoading();
      }
    }
  },
});
</script>
