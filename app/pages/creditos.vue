<template>
  <v-container
    class="d-flex flex-column align-center justify-center text-center h-100"
  >
    <v-app-bar elevation="0" color="transparent">
      <template #prepend>
        <v-app-bar-nav-icon>
          <img
            src="/images/agendinha_logo.png"
            alt="Logo Agendinha"
            class="logo"
          />
        </v-app-bar-nav-icon>
      </template>
    </v-app-bar>
    <section class="credits d-flex flex-column align-center ga-6 w-100">
      <div class="credits__card w-100">
        <h2 class="credits__label mb-4">Desenvolvedores</h2>
        <ul class="credits__devs">
          <li v-for="dev in developers" :key="dev">
            <span class="font-weight-medium mt-2">{{ dev }}</span>
          </li>
        </ul>
        <v-divider class="my-5" />
        <div class="credits__info">
          <v-icon icon="mdi-school-outline" color="blue-dark" />
          <div>
            <p class="credits__label">Coordenação</p>
            <p class="font-weight-medium">{{ coordinator }}</p>
          </div>
        </div>
        <div class="credits__info mt-4">
          <v-icon icon="mdi-map-marker-outline" color="blue-dark" />
          <div>
            <p class="credits__label">Instituição</p>
            <p class="font-weight-medium">{{ institution }}</p>
          </div>
        </div>
      </div>
      <p class="text-body-2 text-medium-emphasis text-center">
        Feito com
        <v-icon
          icon="mdi-heart"
          color="#e32585"
          size="small"
          role="img"
          aria-label="amor"
          class="credits__heart mx-1"
        />
        por Codelab Unifesp
      </p>
      <div class="credits__info mt-4">
        <v-img src="/images/codelab_logo.png" width="100"></v-img>
        <v-img src="/images/unifesp_logo.png" width="100"></v-img>
      </div>
      <NuxtLink to="/login">
        <v-btn class="content">Voltar</v-btn>
      </NuxtLink>
    </section>
  </v-container>
</template>

<script lang="ts" setup>
const developers = [
  "Bruno de Abreu Correia", 
  "Bruno Kenji Sato", 
  "Caio Abe", 
  "Enzo Cerávolo", 
  "Guilherme Samuel dos Santos",
  "Henrique Rodrigues Ribeiro", 
];
const coordinator = "Prof.ª Dr.ª Denise Stringhini";
const institution = "ICT/UNIFESP · São José dos Campos";
</script>

<style scoped>
.logo {
  width: 100px;
  margin-left: 70px;
}

.content {
  min-width: 350px;
}

.credits {
  max-width: 480px;
}

.credits__card {
  background-color: #ecedf4;
  border-radius: 20px;
  padding: 24px;
}
 
.credits__label {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(0, 0, 0, 0.55);
}
 
.credits__devs {
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
  gap: 24px;
  padding: 0;
  list-style: none;
}
 
.credits__info {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  text-align: left;
}
 
.credits__heart {
  animation: heartbeat 1.6s ease-in-out infinite;
}
 
@keyframes heartbeat {
  0%,
  60%,
  100% {
    transform: scale(1);
  }
  15% {
    transform: scale(1.25);
  }
  30% {
    transform: scale(1);
  }
  42% {
    transform: scale(1.18);
  }
}
 
@media (prefers-reduced-motion: reduce) {
  .credits__heart {
    animation: none;
  }
}
</style>
