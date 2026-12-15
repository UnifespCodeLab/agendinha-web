<template>
  <v-container>
    <v-app-bar>
      <template #prepend>
        <v-app-bar-nav-icon>
          <NuxtLink href="/editar-perfil">
            <v-icon
              style="background-color: #d7f2ff"
              class="pa-4 rounded-xl"
              color="blue-dark"
              icon="mdi-chevron-left"
            />
          </NuxtLink>
        </v-app-bar-nav-icon>
        <v-app-bar-title class="font-weight-bold ml-2"
          >Alterar senha</v-app-bar-title
        >
      </template>
    </v-app-bar>
    <v-main>
      <v-text-field
        v-model="user.senhaAtual.value"
        label="Senha atual"
        :type="user.senhaAtual.show ? 'text' : 'password'"
        :append-inner-icon="user.senhaAtual.show ? 'mdi-eye' : 'mdi-eye-off'"
        @click:append-inner="user.senhaAtual.show = !user.senhaAtual.show"
      />
      <div class="d-flex justify-end mb-2">
        <v-btn
          variant="text"
          size="small"
          class="text-blue-dark px-0"
          :loading="enviandoReset"
          :disabled="enviandoReset || resetCooldown > 0"
          @click="forgotPassword"
        >
          {{ resetCooldown > 0 ? `Reenviar em ${resetCooldown}s` : "Esqueci minha senha" }}
        </v-btn>
      </div>
      <v-text-field
        v-model="user.novaSenha.value"
        label="Nova Senha"
        :type="user.novaSenha.show ? 'text' : 'password'"
        :append-inner-icon="user.novaSenha.show ? 'mdi-eye' : 'mdi-eye-off'"
        @click:append-inner="user.novaSenha.show = !user.novaSenha.show"
      />
      <v-text-field
        v-model="user.confirmarNovaSenha.value"
        label="Confirmar Senha"
        :type="user.confirmarNovaSenha.show ? 'text' : 'password'"
        :append-inner-icon="
          user.confirmarNovaSenha.show ? 'mdi-eye' : 'mdi-eye-off'
        "
        @click:append-inner="
          user.confirmarNovaSenha.show = !user.confirmarNovaSenha.show
        "
      />
      <v-btn class="w-100" @click="updatePassword">Alterar Senha</v-btn>
    </v-main>
  </v-container>
</template>

<script lang="ts">
import type UserNewPasswordWithLogin from "~/types/userNewPasswordWithLogin";
import { useAuthStore } from "~/stores/auth";
import { useLoaderStore } from "~/stores/loader";

export default defineComponent({
  name: "UpdatePassword",
  setup() {
    definePageMeta({ requiresRole: "ROLE_USER" });
  },
  data() {
    return {
      user: {
        senhaAtual: {
          value: "",
          show: false,
        },
        novaSenha: {
          value: "",
          show: false,
        },
        confirmarNovaSenha: {
          value: "",
          show: false,
        },
      },
      auth: storeToRefs(useAuthStore()),
      loader: useLoaderStore(),
      toast: useNuxtApp().$toast as any,
      enviandoReset: false,
      resetCooldown: 0,
      resetTimer: null as ReturnType<typeof setInterval> | null,
    };
  },
  beforeUnmount() {
    if (this.resetTimer) clearInterval(this.resetTimer);
  },
  methods: {
    async forgotPassword() {
      const email = this.auth.user?.email;
      if (!email) {
        this.toast.error("Não foi possível identificar o seu e-mail.");
        return;
      }

      this.enviandoReset = true;
      try {
        const { $api } = useNuxtApp();
        await $api("/usuarios/email/redefinir-senha", {
          method: "POST",
          body: { email },
        });

        this.toast.success(`Enviamos as instruções para ${email}.`);
        this.startCooldown();
      } catch (err: any) {
        const status = err?.statusCode ?? err?.status ?? err?.response?.status;

        if (status === 403) {
          this.toast.error(
            "Esta conta não permite redefinir a senha por e-mail (login com Google ou cadastro não confirmado).",
          );
        } else if (status === 401) {
          this.toast.error("Não existe nenhuma conta associada a este e-mail.");
        } else {
          this.toast.error("Não foi possível enviar o e-mail. Tente novamente.");
        }
        console.error(err);
      } finally {
        this.enviandoReset = false;
      }
    },
    startCooldown(segundos = 60) {
      this.resetCooldown = segundos;
      if (this.resetTimer) clearInterval(this.resetTimer);
      this.resetTimer = setInterval(() => {
        this.resetCooldown--;
        if (this.resetCooldown <= 0 && this.resetTimer) {
          clearInterval(this.resetTimer);
          this.resetTimer = null;
        }
      }, 1000);
    },
    async updatePassword() {
      if (this.user.novaSenha.value !== this.user.confirmarNovaSenha.value) {
        this.toast.error("Senhas não são iguais.");
        return;
      }

      this.loader.startLoading();
      try {
        const { $api } = useNuxtApp();
        const token = useCookie("token");

        const body: UserNewPasswordWithLogin = {
          id: this.auth.user.id_usuario,
          senha_atual: this.user.senhaAtual.value,
          senha_nova: this.user.novaSenha.value,
        };

        await $api("/usuarios/redefinir-senha", {
          method: "PUT",
          headers: { Authorization: `Bearer ${token.value}` },
          body,
        });

        this.toast.success("Senha alterada com sucesso.");
        this.$router.push("/perfil");
      } catch (err: any) {
        const status = err?.statusCode ?? err?.status ?? err?.response?.status;
        const code = err?.data?.code ?? err?.response?._data?.code;

        if (code === "senha_atual_incorreta" || status === 401) {
          this.toast.error("Senha atual incorreta. Se não lembra, use “Esqueci minha senha”.");
        } else if (status === 400) {
          this.toast.error("Dados inválidos. Verifique a nova senha.");
        } else {
          this.toast.error("Erro ao alterar senha.");
        }
        console.error(err);
      } finally {
        this.loader.endLoading();
      }
    },
  },
});
</script>
