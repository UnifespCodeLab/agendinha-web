<template>
  <legal-document
    titulo="Termos de uso"
    :secoes="secoes"
    :outro-link="{
      to: '/politica-de-privacidade',
      label: 'Ler a política de privacidade',
    }"
  />
</template>

<script lang="ts" setup>
import {
  NOME_APP,
  ORGANIZACAO,
  EMAIL_CONTATO,
  FORO,
  type LegalSection,
} from "~/utils/legalInfo";

const secoes: LegalSection[] = [
  {
    titulo: "1. Aceitação dos termos",
    paragrafos: [
      `Ao criar uma conta ou usar o ${NOME_APP}, você declara que leu e concorda com estes termos. Se não concordar, não utilize o aplicativo.`,
    ],
  },
  {
    titulo: "2. Sobre o serviço",
    paragrafos: [
      `O ${NOME_APP} é um aplicativo mantido por ${ORGANIZACAO} que permite acompanhar compromissos, consultas e exames, e receber avisos e lembretes.`,
      "O aplicativo organiza informações de agendamento. Ele não substitui a orientação, o diagnóstico ou o atendimento de profissionais de saúde.",
    ],
  },
  {
    titulo: "3. Cadastro e conta",
    paragrafos: [
      "Para usar o aplicativo, você precisa fornecer informações verdadeiras e mantê-las atualizadas. Alguns recursos só ficam disponíveis após a confirmação do cadastro.",
      "Você é responsável por manter a sua senha em sigilo e por toda atividade feita com a sua conta. Se suspeitar de uso indevido, altere a senha e avise-nos.",
    ],
  },
  {
    titulo: "4. Uso adequado",
    paragrafos: ["Ao usar o aplicativo, você se compromete a não:"],
    itens: [
      "fornecer dados falsos ou usar a conta de outra pessoa;",
      "tentar acessar áreas restritas, dados de terceiros ou o sistema sem autorização;",
      "interferir no funcionamento do serviço ou tentar sobrecarregá-lo;",
      "usar o aplicativo para fins ilegais ou que prejudiquem outras pessoas.",
    ],
  },
  {
    titulo: "5. Agendamentos e compromissos",
    paragrafos: [
      "Os compromissos exibidos no aplicativo são cadastrados pela equipe responsável. Em caso de divergência, vale a informação confirmada diretamente com a organização.",
      "Remarcações e cancelamentos seguem as regras de cada serviço e devem ser combinados com a equipe.",
    ],
  },
  {
    titulo: "6. Notificações",
    paragrafos: [
      "Você pode ativar ou desativar as notificações a qualquer momento nas configurações do aplicativo e do seu aparelho. Notificações não são garantidas: dependem da conexão, do sistema do aparelho e de serviços de terceiros.",
      "Por isso, confira periodicamente a lista de compromissos dentro do aplicativo.",
    ],
  },
  {
    titulo: "7. Propriedade intelectual",
    paragrafos: [
      `O nome, o logotipo, o design e o código do ${NOME_APP} pertencem a ${ORGANIZACAO} ou a seus licenciantes. Você recebe apenas o direito de usar o aplicativo para fins pessoais, sem copiar, modificar ou redistribuir seus conteúdos.`,
    ],
  },
  {
    titulo: "8. Limitação de responsabilidade",
    paragrafos: [
      "Trabalhamos para manter o aplicativo disponível e seguro, mas ele é oferecido no estado em que se encontra, podendo ficar indisponível por manutenção, falhas técnicas ou fatores fora do nosso controle.",
      "Na extensão permitida pela lei, não nos responsabilizamos por prejuízos decorrentes de indisponibilidade, de notificações não recebidas ou do uso indevido da conta por falta de cuidado com a senha.",
    ],
  },
  {
    titulo: "9. Encerramento da conta",
    paragrafos: [
      "Você pode solicitar o encerramento da sua conta a qualquer momento. Podemos suspender ou encerrar contas que violem estes termos.",
    ],
  },
  {
    titulo: "10. Alterações nos termos",
    paragrafos: [
      "Podemos atualizar estes termos. Quando a mudança for relevante, avisaremos pelo aplicativo ou por e-mail. Continuar usando o serviço depois do aviso significa que você aceita a nova versão.",
    ],
  },
  {
    titulo: "11. Contato e foro",
    paragrafos: [
      `Em caso de dúvidas, escreva para ${EMAIL_CONTATO}.`,
      `Estes termos são regidos pela legislação brasileira. Fica eleito o foro de ${FORO} para resolver eventuais conflitos, ressalvados os direitos do consumidor.`,
    ],
  },
];
</script>