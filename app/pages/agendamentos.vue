<template>
  <v-container class="pa-0 h-100 position-fixed">
    <push-permission-dialog />
    <v-text-field
      v-model="search"
      prepend-inner-icon="mdi-magnify"
      rounded="pill"
      bg-color="#ECEDF4"
      base-color="white"
      class="mt-6 mx-3"
      label="Buscar compromisso"
    />
    <div class="d-flex flex-column ga-2">
      <v-tabs v-model="tab">
        <v-tab class="w-50" color="black" value="appointment">
          <div class="tab-content d-flex align-center">
            <Icon
              class="mr-2"
              :style="
                tab === 'appointment'
                  ? 'transform: rotate(-10deg); transition: transform 0.3s ease;'
                  : 'transform: none; transition: transform 0.3s ease;'
              "
              name="icons:bookmark-icons"
              size="25"
            />
            <p class="font-weight-bold">Agendamentos</p>
          </div>
        </v-tab>
        <v-tab class="w-50" color="black" value="calendar">
          <div class="tab-content d-flex align-center">
            <Icon
              class="mr-2"
              :style="
                tab === 'calendar'
                  ? 'transform: rotate(-10deg); transition: transform 0.3s ease;'
                  : 'transform: none; transition: transform 0.3s ease;'
              "
              name="icons:calendar"
              size="25"
            />
            <p class="font-weight-bold">Calendário</p>
          </div>
        </v-tab>
      </v-tabs>
      <v-tabs-window v-model="tab" class="px-3">
        <v-tabs-window-item value="appointment">
          <div class="loading-area">
            <section v-if="noAppointments">
              <p class="text-center">Sem compromissos nas próximas semanas.</p>
            </section>
            <section v-else class="scroll">
              <section v-if="weekAppointments.length > 0">
                <p class="mb-2">
                  {{ statusMessage.begin }}
                  <span class="text-blue-dark font-weight-bold">{{
                    statusMessage.middle
                  }}</span>
                  {{ statusMessage.end }} para esta semana.
                </p>
                <appointment-card-generator
                  :appointments="weekAppointments"
                  @request-details="requestDetails"
                />
              </section>
              <section v-if="futureAppointments.length > 0">
                <p class="mt-4 mb-4">Compromissos futuros</p>
                <appointment-card-generator
                  :appointments="futureAppointments"
                  @request-details="requestDetails"
                />
              </section>
            </section>
            <div v-if="loader.isLoading" class="loading-layer">
              <v-progress-circular indeterminate color="primary" />
            </div>
          </div>
        </v-tabs-window-item>
        <v-tabs-window-item value="calendar">
          <section class="calendar">
            <ClientOnly>
              <component
                :is="'NewCalendar'"
                locale="pt-BR"
                expanded
                borderless
                transparent
                :attributes="attributes"
                @dayclick="onDayClick"
              />
            </ClientOnly>
          </section>
          <div class="loading-area">
            <section v-if="dayAppointments.length > 0" class="scroll">
              <p class="mt-4 mb-4">Compromissos marcados nesse dia</p>
              <appointment-card-generator
                :appointments="dayAppointments"
                @request-details="requestDetails"
              />
            </section>
            <section v-else class="text-center pt-8">
              Nenhum compromisso nesse dia
            </section>
            <div v-if="loader.isLoading" class="loading-layer">
              <v-progress-circular indeterminate color="primary" />
            </div>
          </div>
        </v-tabs-window-item>
      </v-tabs-window>
    </div>
    <div v-if="showAppointmentDetails">
      <appointment-card
        :id_agendamento="selectedAppointment.id_agendamento"
        :titulo="selectedAppointment.titulo"
        :descricao="selectedAppointment.descricao"
        :medico="selectedAppointment.medico"
        :data="selectedAppointment.data"
        :local="selectedAppointment.local"
        :nome_paciente="selectedAppointment.nome_paciente"
        :lembrete_enviado="selectedAppointment.lembrete_enviado"
        :show="showAppointmentDetails"
        :modo_google="auth.user.google_conectado"
        @close="showAppointmentDetails = false"
      />
    </div>
  </v-container>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import moment from "moment";
import type Appointment from "~/types/appointment";
import type CalendarAttributes from "~/types/calendarAttributes";
import type CalendarDay from "~/types/calendarDay";
import convertToISODate from "~/utils/convertToISODate";
import { useLoaderStore } from "~/stores/loader";
import { useAuthStore } from "~/stores/auth";

definePageMeta({
  showHeader: true,
  requiresRole: "ROLE_USER",
});

const { $api, $toast } = useNuxtApp();
const toast = $toast as any;
const token = useCookie("token");
const loader = useLoaderStore();
const auth = useAuthStore();

const allAppointments = ref<Appointment[]>([]);
const search = ref("");
const tab = ref<string | null>(null);
const selectedDate = ref(new Date());
const showAppointmentDetails = ref(false);
const selectedAppointment = ref({} as Appointment);
const hasLoaded = ref(false);

let pollTimer: ReturnType<typeof setInterval> | null = null;
let fetching = false;
let initialized = false;

const matchesSearch = (appointment: Appointment) =>
  appointment.titulo
    .toLowerCase()
    .includes((search.value ?? "").toLowerCase());

function weekPosition(appointment: Appointment) {
  const week = moment(convertToISODate(appointment.data)).startOf("isoWeek");
  const currentWeek = moment().startOf("isoWeek");

  if (week.isSame(currentWeek)) return 0;
  return week.isAfter(currentWeek) ? 1 : -1;
}

const thisWeek = computed(() =>
  allAppointments.value.filter((a) => weekPosition(a) === 0),
);
const upcoming = computed(() =>
  allAppointments.value.filter((a) => weekPosition(a) === 1),
);

const weekAppointments = computed(() => thisWeek.value.filter(matchesSearch));
const futureAppointments = computed(() => upcoming.value.filter(matchesSearch));

const dayAppointments = computed(() =>
  allAppointments.value.filter(
    (a) =>
      moment(convertToISODate(a.data)).isSame(selectedDate.value, "day") &&
      matchesSearch(a),
  ),
);

const noAppointments = computed(
  () =>
    hasLoaded.value && !thisWeek.value.length && !upcoming.value.length,
);

const statusMessage = computed(() => {
  const total = weekAppointments.value.length;
  const single = total === 1;

  return {
    begin: single ? "Existe" : "Existem",
    middle: `${total} ${single ? "compromisso" : "compromissos"}`,
    end: single ? "agendado" : "agendados",
  };
});

const attributes = computed<CalendarAttributes[]>(() => [
  {
    key: "today",
    highlight: { color: "blue", fillMode: "light" },
    dates: new Date(),
  },
  ...allAppointments.value.map((a) => ({
    key: String(a.id_agendamento),
    bar: { style: { backgroundColor: "#E32585" } },
    dates: convertToISODate(a.data),
  })),
]);

// Métodos
async function loadAppointments(silent = false) {
  if (fetching) return;
  fetching = true;
  if (!silent) loader.startLoading();

  try {
    const response: any = await $api("/agendamentos/usuario", {
      method: "GET",
      headers: { Authorization: `Bearer ${token.value}` },
    });
    const loaded: Appointment[] = response.data ?? [];

    const knownIds = new Set(allAppointments.value.map((a) => a.id_agendamento));
    const arrived = initialized
      ? loaded.filter((a) => !knownIds.has(a.id_agendamento))
      : [];

    allAppointments.value = loaded;
    initialized = true;

    if (arrived.length === 1) {
      toast.success(`Novo compromisso: ${arrived[0]!.titulo}`);
    } else if (arrived.length > 1) {
      toast.success(`${arrived.length} novos compromissos`);
    }
  } catch (e) {
    if (silent) console.warn("Falha ao atualizar agendamentos", e);
    else console.error(e);
  } finally {
    hasLoaded.value = true;
    fetching = false;
    if (!silent) loader.endLoading();
  }
}

function onVisibilityChange() {
  if (!document.hidden) loadAppointments(true);
}

function onDayClick(selectedDay: CalendarDay) {
  selectedDate.value = selectedDay.date;
}

function requestDetails(appointment: Appointment) {
  selectedAppointment.value = appointment;
  showAppointmentDetails.value = true;
}

watch(
  () => auth.notifications,
  (novas: any[], antigas: any[]) => {
    if ((novas?.length ?? 0) > (antigas?.length ?? 0)) loadAppointments(true);
  },
);

onMounted(() => {
  loadAppointments();
  pollTimer = setInterval(() => {
    if (!document.hidden) loadAppointments(true);
  }, 10_000);
  document.addEventListener("visibilitychange", onVisibilityChange);
});

onBeforeUnmount(() => {
  if (pollTimer) clearInterval(pollTimer);
  document.removeEventListener("visibilitychange", onVisibilityChange);
});
</script>

<style scoped>
.scroll {
  overflow-y: auto;
  max-height: calc(100dvh - 220px);
  padding-bottom: 80px;
}

.calendar {
  background-color: #ecedf4;
  border-radius: 30px;
}

.loading-area {
  position: relative;
  min-height: 120px;
}

.loading-layer {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  justify-content: center;
  padding-top: 32px;
  background-color: rgb(var(--v-theme-background));
}
</style>