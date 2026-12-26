<template>
  <v-container class="d-flex ga-2 flex-column">
    <v-app-bar>
      <template #prepend>
        <v-app-bar-nav-icon>
          <NuxtLink href="/boas-vindas">
            <v-icon
              style="background-color: #d7f2ff"
              class="pa-4 rounded-xl"
              color="blue-dark"
              icon="mdi-chevron-left"
            />
          </NuxtLink>
        </v-app-bar-nav-icon>
        <v-app-bar-title class="font-weight-bold ml-2"
          >Fazer login</v-app-bar-title
        >
      </template>
    </v-app-bar>
    <v-main class="d-flex flex-column ga-2 w-100 align-center">
      <p class="font-weight-bold text-h6 mb-3">Insira seus dados</p>
      <section class="content">
        <v-text-field
          v-model="user.email"
          prepend-inner-icon="mdi-email-outline"
          label="E-mail"
        />
        <v-text-field
          v-model="user.senha"
          prepend-inner-icon="mdi-form-textbox-password"
          label="Senha"
          :type="show ? 'text' : 'password'"
          :append-inner-icon="show ? 'mdi-eye' : 'mdi-eye-off'"
          @click:append-inner="show = !show"
        />
      </section>
      <NuxtLink
        href="/pedido-alteracao-senha"
        class="font-weight-bold mb-4 text-blue-dark"
        >Esqueci minha senha</NuxtLink
      >
      <v-btn class="content" :loading="loader.isLoading" @click="login" >Entrar</v-btn>
      <p class="text-center">ou</p>
      <v-btn
        color="black"
        width="250"
        class="align-self-center"
        variant="outlined"
        @click="loginWithGoogle"
        :loading="loader.isLoading"
      >
        <Icon class="mr-4" name="icons:google-logo" size="30" />
        Entrar com o Google
      </v-btn>
    </v-main>
  </v-container>
</template>

<script setup lang="ts">
import { useAuthStore } from "~/stores/auth";
import { useLoaderStore } from "~/stores/loader";
import { validateEmail } from "~/utils/validate";

const auth = useAuthStore();
const loader = useLoaderStore();
const router = useRouter();
const { $toast } = useNuxtApp();

const user = reactive({
  email: "",
  senha: "",
});
const show = ref(false);

function redirectByRole() {
  router.push(auth.user.role === "ROLE_ADMIN" ? "/admin" : "/agendamentos");
}

function showError(message: string) {
  $toast.error(message);
  loader.endLoading();
}

function loginWithGoogle() {
  auth.authenticateUserGoogle(async (status: number, data: any) => {
    if (status === 403) {
      showError("Este e-mail já foi criado sem o login via Google. Use outro.");
      return;
    }

    if (status !== 200) {
      showError(data.message);
      return;
    }

    loader.endLoading();
    redirectByRole();
  });
}

async function login() {
  loader.startLoading();

  if (!validateEmail(user.email)) {
    showError("E-mail inválido.");
    return;
  }

  if (!user.senha) {
    showError("Senha inválida.");
    return;
  }

  const { status, data } = await auth.authenticateUser(user);

  if (status === 200) {
    loader.endLoading();
    redirectByRole();
    return;
  }

  if (status === 401 || status === 400) {
    showError(data.error);
    return;
  }

  if (status === 403) {
    showError("Conta não confirmada.");
    return;
  }

  showError("Erro ao fazer login.");
}
</script>

<style scoped>
.content {
  min-width: 350px;
}
</style>
