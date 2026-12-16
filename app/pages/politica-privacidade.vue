<template>
  <legal-document
    titulo="Política de privacidade"
    :secoes="secoes"
    :outro-link="{ to: '/termos-de-uso', label: 'Ler os termos de uso' }"
  />
</template>

<script lang="ts" setup>
import {
  NOME_APP,
  ORGANIZACAO,
  EMAIL_CONTATO,
  type LegalSection,
} from "~/utils/legalInfo";

const secoes: LegalSection[] = [
  {
    titulo: "1. Quem é o responsável",
    paragrafos: [
      `${ORGANIZACAO} é a controladora dos dados pessoais tratados no ${NOME_APP}, nos termos da Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018). Contato: ${EMAIL_CONTATO}.`,
    ],
  },
  {
    titulo: "2. Quais dados coletamos",
    paragrafos: ["Tratamos apenas os dados necessários para o serviço:"],
    itens: [
      "dados de cadastro: nome e e-mail;",
      "dados de acesso: senha (armazenada de forma criptografada) ou, se você entrar com o Google, os dados básicos da sua conta Google;",
      "dados de agendamento: título, descrição, data, local e profissional dos seus compromissos;",
      "dados de notificação: o identificador técnico do seu aparelho ou navegador para envio de notificações push e as suas preferências de aviso;",
      "dados técnicos: registros de acesso e informações do aparelho necessárias para segurança e funcionamento.",
    ],
  },
  {
    titulo: "3. Dados sensíveis",
    paragrafos: [
      "Informações sobre consultas e exames podem revelar dados de saúde, que a LGPD considera sensíveis. Tratamos esses dados somente para exibir e lembrar os seus compromissos e com o nível de proteção reforçado que a lei exige.",
    ],
  },
  {
    titulo: "4. Para que usamos os dados",
    paragrafos: [],
    itens: [
      "criar e manter a sua conta;",
      "mostrar os seus compromissos e enviar lembretes e avisos;",
      "enviar comunicados da organização, quando você optar por recebê-los;",
      "proteger a conta, prevenir fraudes e cumprir obrigações legais;",
      "melhorar o desempenho e a estabilidade do aplicativo.",
    ],
  },
  {
    titulo: "5. Base legal",
    paragrafos: [
      "Tratamos os dados com base na execução do serviço que você solicitou, no cumprimento de obrigações legais, no legítimo interesse de manter o aplicativo seguro e, quando necessário, no seu consentimento, como na ativação das notificações. Você pode retirar o consentimento quando quiser.",
    ],
  },
  {
    titulo: "6. Notificações push",
    paragrafos: [
      "Só enviamos notificações se você aceitar o pedido de permissão. Você pode desativá-las nas configurações do aplicativo, escolhendo quais tipos deseja receber, ou nas configurações do navegador e do aparelho.",
    ],
  },
  {
    titulo: "7. Compartilhamento",
    paragrafos: [
      "Não vendemos os seus dados. Podemos compartilhá-los apenas com:",
    ],
    itens: [
      "prestadores que hospedam e operam o serviço (servidores, envio de e-mail e de notificações);",
      "o Google, caso você use o login ou a integração com a sua conta Google;",
      "autoridades públicas, quando houver obrigação legal ou ordem judicial.",
    ],
  },
  {
    titulo: "8. Armazenamento e segurança",
    paragrafos: [
      "Usamos conexão criptografada (HTTPS), senhas protegidas e controle de acesso. Nenhum sistema é totalmente imune a falhas, mas, em caso de incidente que possa causar risco a você, comunicaremos você e a autoridade competente, conforme a lei.",
    ],
  },
  {
    titulo: "9. Por quanto tempo guardamos",
    paragrafos: [
      "Mantemos os dados enquanto a sua conta estiver ativa e pelo prazo necessário para cumprir obrigações legais. Depois disso, eles são excluídos ou anonimizados.",
    ],
  },
  {
    titulo: "10. Seus direitos",
    paragrafos: ["Você pode, a qualquer momento, solicitar:"],
    itens: [
      "confirmação de que tratamos os seus dados e acesso a eles;",
      "correção de dados incompletos ou desatualizados;",
      "anonimização, bloqueio ou exclusão de dados desnecessários;",
      "portabilidade dos dados;",
      "informações sobre com quem os dados são compartilhados;",
      "revogação do consentimento e exclusão da conta.",
    ],
  },
  {
    titulo: "11. Menores de idade",
    paragrafos: [
      "O tratamento de dados de crianças e adolescentes deve ter o consentimento de um responsável legal. Se você acredita que um menor se cadastrou sem essa autorização, entre em contato para que possamos corrigir a situação.",
    ],
  },
  {
    titulo: "12. Alterações e contato",
    paragrafos: [
      "Esta política pode ser atualizada, e a data da última revisão aparece no topo da página.",
      `Para exercer seus direitos ou tirar dúvidas, escreva para ${EMAIL_CONTATO}.`,
    ],
  },
];
</script>