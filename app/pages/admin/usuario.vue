<template>
  <v-container class="h-100 position-fixed">
    <v-main>
      <v-tabs v-model="tab">
        <v-tab class="w-1/3" color="black" value="list">
          <p class="font-weight-bold">Lista</p>
        </v-tab>
        <v-tab class="w-1/3" color="black" value="create-user">
          <p class="font-weight-bold">Novo Usuário</p>
        </v-tab>
        <v-tab class="w-1/3" color="black" value="create-guardian">
          <p class="font-weight-bold">Novo Responsável</p>
        </v-tab>
      </v-tabs>
      <v-tabs-window v-model="tab" class="px-3 h-full mt-6">
        <v-tabs-window-item value="list">
          <div v-if="loader.isLoading" class="d-flex justify-center py-6">
            Carregando...
          </div>
          <p
            v-else-if="!users.length"
            class="text-center text-medium-emphasis py-6"
          >
            Nenhum usuário encontrado.
          </p>
          <UserCardGenerator
            v-else
            :users="users"
            @request-details="openSelectedUser"
          />
        </v-tabs-window-item>
        <v-tabs-window-item value="create-user" class="px-3 h-full mt-6">
          <v-switch
            v-model="haveGuardian"
            label="Associar a algum responsável"
            class="ma-0 pa-0"
            inset
            density="compact"
            hide-details
          />
          <v-autocomplete
            v-if="haveGuardian"
            v-model="selectedGuardian"
            v-model:search="guardianSearch!"
            :items="foundGuardians"
            :loading="searchingGuardians"
            item-title="nome"
            return-object
            prepend-inner-icon="mdi-account-search"
            label="Responsável"
            placeholder="Buscar por nome..."
            class="mt-4"
            clearable
            :hide-no-data="!guardianSearch || guardianSearch.length < 2"
          >
            <template #no-data>
              <v-list-item>
                <v-list-item-title
                  v-if="searchingGuardians"
                  class="d-flex align-center"
                >
                  <v-progress-circular
                    indeterminate
                    size="20"
                    width="2"
                    color="primary"
                    class="mr-2"
                  />
                  Buscando responsáveis...
                </v-list-item-title>
                <v-list-item-title v-else>
                  Nenhum responsável encontrado.
                </v-list-item-title>
              </v-list-item>
            </template>
            <template #item="{ props, item }">
              <v-list-item v-bind="props" :subtitle="item.raw.email" />
            </template>
          </v-autocomplete>
          <v-mask-input
            v-if="!haveGuardian"
            v-model="user.telefone"
            prepend-inner-icon="mdi-phone-outline"
            class="mt-4"
            label="Telefone"
            mask="(##) #####-####"
          />
          <v-text-field
            v-if="!haveGuardian"
            v-model="user.email"
            prepend-inner-icon="mdi-email-outline"
            label="E-mail"
          />
          <v-text-field
            v-model="user.nome"
            prepend-inner-icon="mdi-account-outline"
            label="Nome"
          />
          <v-text-field
            v-model="user.senha"
            prepend-inner-icon="mdi-form-textbox-password"
            label="Senha"
            :type="show ? 'text' : 'password'"
            :append-inner-icon="show ? 'mdi-eye' : 'mdi-eye-off'"
            @click:append-inner="show = !show"
          />
          <v-btn class="w-100" :loading="loader.isLoading" @click="registerUser">
            Criar conta
          </v-btn>
        </v-tabs-window-item>
        <v-tabs-window-item value="create-guardian" class="px-3 h-full">
          <v-mask-input
            v-model="guardian.telefone"
            prepend-inner-icon="mdi-phone-outline"
            class="mt-4"
            label="Telefone"
            mask="(##) #####-####"
          />
          <v-text-field
            v-model="guardian.email"
            prepend-inner-icon="mdi-email-outline"
            label="E-mail"
          />
          <v-text-field
            v-model="guardian.nome"
            prepend-inner-icon="mdi-account-outline"
            label="Nome"
          />
          <v-btn
            class="w-100"
            :loading="loader.isLoading"
            @click="registerGuardian"
          >
            Criar responsável
          </v-btn>
        </v-tabs-window-item>
      </v-tabs-window>
    </v-main>
    <div v-if="showDetails">
      <UserEditCard
        v-bind="selectedUser"
        @close="showDetails = false"
        @saved="loadUsers"
        @deleted="loadUsers"
      />
    </div>
  </v-container>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { useLoaderStore } from "~/stores/loader";
import type UserRegister from "~/types/userRegister";
import type { User } from "~/types/user";
import type GuardianRegister from "~/types/guardianRegister";
import type ShowUser from "~/types/showUser";

const EMAIL_REGEX = /^[A-Za-z][A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const PHONE_BR_REGEX =
  /^(?:\+?55\s?)?(?:\(?[1-9][0-9]\)?\s?)?(?:9\d{4}|[2-5]\d{3})-?\d{4}$/;

definePageMeta({
  namepage: "Gerenciar Usuários",
  showHeader: true,
  requiresRole: "ROLE_ADMIN",
});

const { $api, $toast } = useNuxtApp();
const toast = $toast as any;
const token = useCookie("token");
const loader = useLoaderStore();

const user = reactive({
  email: "",
  nome: "",
  senha: "",
  telefone: "",
} as UserRegister);
const guardian = reactive({
  email: "",
  nome: "",
  telefone: "",
} as GuardianRegister);

const haveGuardian = ref(false);
const selectedGuardian = ref<any>(null);
const guardianSearch = ref<string | null>("");
const foundGuardians = ref<any[]>([]);
const searchingGuardians = ref(false);
let guardianSearchTimeout: ReturnType<typeof setTimeout> | null = null;

const users = ref<User[]>([]);
const show = ref(false);
const tab = ref<string | null>("list");
const showDetails = ref(false);
const selectedUser = ref({ show: false } as ShowUser);

function authHeaders() {
  return { Authorization: `Bearer ${token.value}` };
}

function openSelectedUser(selected: User) {
  selectedUser.value = {
    id_usuario: selected.id_usuario,
    telefone: selected.telefone || selected.responsavel?.telefone,
    nome: selected.nome,
    email: selected.email,
    cadastro_confirmado: selected.cadastro_confirmado,
    nome_responsavel: selected.responsavel?.nome,
    show: true,
  } as ShowUser;
  showDetails.value = true;
}

function clearGuardianSelection() {
  selectedGuardian.value = null;
  guardianSearch.value = "";
  foundGuardians.value = [];
}

async function loadUsers() {
  loader.startLoading();
  try {
    const response: any = await $api("/admin/usuarios", {
      headers: authHeaders(),
      query: { page_size: 100 },
    });
    users.value = response.data.results.filter(
      (item: User) => item.role === "ROLE_USER",
    );
  } catch (e) {
    console.error(e);
    toast.error("Não foi possível carregar os usuários.");
  } finally {
    loader.endLoading();
  }
}

async function registerUser() {
  if (!haveGuardian.value) {
    if (!EMAIL_REGEX.test(user.email)) {
      toast.error("E-mail inválido.");
      return;
    }

    if (!PHONE_BR_REGEX.test(user.telefone)) {
      toast.error("Telefone inválido.");
      return;
    }
  }

  if (!user.senha) {
    toast.error("Senha inválida.");
    return;
  }

  if (haveGuardian.value && !selectedGuardian.value) {
    toast.error("Selecione um responsável.");
    return;
  }

  loader.startLoading();
  try {
    const body: Record<string, any> = { ...user };

    if (haveGuardian.value) {
      const selected = selectedGuardian.value;
      body.email = selected.email;
      body.telefone = selected.telefone;
      body.id_responsavel =
        selected.id_responsavel ?? selected.id_usuario ?? selected.id;
    } else {
      body.telefone = user.telefone.replace(/[^0-9]/g, "");
    }

    const response: any = await $api("/admin/usuarios/registrar", {
      method: "POST",
      body,
      headers: authHeaders(),
    });

    if (response.status == 200) {
      toast.success("E-mail de cadastro enviado.");
      Object.assign(user, { email: "", nome: "", senha: "", telefone: "" });
      haveGuardian.value = false;
      await loadUsers();
    } else {
      toast.error(response.data.message);
    }
  } catch (e) {
    console.error(e);
    toast.error("Erro ao fazer o cadastro.");
  } finally {
    loader.endLoading();
  }
}

async function registerGuardian() {
  if (!guardian.nome || guardian.nome.trim().length < 2) {
    toast.error("Nome inválido.");
    return;
  }

  if (!EMAIL_REGEX.test(guardian.email)) {
    toast.error("E-mail inválido.");
    return;
  }

  if (!PHONE_BR_REGEX.test(guardian.telefone)) {
    toast.error("Telefone inválido.");
    return;
  }

  loader.startLoading();
  try {
    const response: any = await $api("/responsaveis/create", {
      method: "POST",
      body: {
        ...guardian,
        telefone: guardian.telefone.replace(/[^0-9]/g, ""),
      },
      headers: authHeaders(),
    });

    if (response.status == 200 || response.status == 201) {
      toast.success("Responsável criado com sucesso.");
      Object.assign(guardian, { email: "", nome: "", telefone: "" });
    } else if (response.status == 401) {
      toast.error(response.data.message);
    }
  } catch (e) {
    console.error(e);
    toast.error("Erro ao criar responsável.");
  } finally {
    loader.endLoading();
  }
}

watch(guardianSearch, (val) => {
  if (guardianSearchTimeout) clearTimeout(guardianSearchTimeout);

  if (selectedGuardian.value && val === selectedGuardian.value.nome) return;

  if (!val || val.length < 2) {
    foundGuardians.value = [];
    searchingGuardians.value = false;
    return;
  }

  searchingGuardians.value = true;

  guardianSearchTimeout = setTimeout(async () => {
    try {
      const res: any = await $api("/responsaveis/pesquisar", {
        method: "GET",
        query: { nome: val },
        headers: authHeaders(),
      });
      foundGuardians.value = res.data || [];
    } catch {
      foundGuardians.value = [];
    }
    searchingGuardians.value = false;
  }, 500);
});

watch(haveGuardian, (val) => {
  if (val) {
    user.email = "";
    user.telefone = "";
  } else {
    clearGuardianSelection();
  }
});

onMounted(loadUsers);

onBeforeUnmount(() => {
  if (guardianSearchTimeout) clearTimeout(guardianSearchTimeout);
});
</script>