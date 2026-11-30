/**
 * Configuração institucional e acadêmica do Desgolpe.
 * 
 * Fiel ao vínculo real: Trabalho acadêmico de Direito Penal de estudantes
 * da Universidade Candido Mendes.
 * 
 * Campos não confirmados permanecem explicitamente sinalizados como pendentes
 * e NÃO devem ser exibidos como dados fáticos ou exemplos fictícios na interface.
 */

export interface AcademicConfig {
  institution: string;
  course: string;
  subject: string;
  description: string;
  legalNature: string;
  confirmedData: {
    institutionName: string;
    area: string;
    academicCharacter: string;
  };
  pendingConfirmation: {
    campus: string;
    turmaOuSemestre: string;
    professorOrientador: string;
    estudantesAutores: string[];
    contatoInstitucional: string;
  };
  disclaimers: {
    general: string;
    notLawyer: string;
    notOfficialPolice: string;
    noFees: string;
  };
}

export const ACADEMIC_INFO: AcademicConfig = {
  institution: 'Universidade Candido Mendes',
  course: 'Faculdade de Direito',
  subject: 'Direito Penal',
  description: 'Trabalho acadêmico de Direito Penal desenvolvido por estudantes para orientação informativa e educacional a vítimas de fraudes digitais.',
  legalNature: 'Iniciativa acadêmica independente de estudantes de graduação sem fins lucrativos ou comerciais.',
  confirmedData: {
    institutionName: 'Universidade Candido Mendes',
    area: 'Direito Penal e Cibersegurança',
    academicCharacter: 'Trabalho acadêmico de graduação',
  },
  pendingConfirmation: {
    campus: 'Pendente de confirmação oficial pelos autores',
    turmaOuSemestre: 'Pendente de confirmação oficial pelos autores',
    professorOrientador: 'Pendente de confirmação oficial pelos autores',
    estudantesAutores: [],
    contatoInstitucional: 'Pendente de definição de canal institucional',
  },
  disclaimers: {
    general: 'O Desgolpe é um trabalho acadêmico de Direito Penal de estudantes da Universidade Candido Mendes. Todas as informações possuem finalidade exclusivamente educativa e de organização preliminar dos fatos.',
    notLawyer: 'A ferramenta não presta consultoria jurídica, não substitui o trabalho privativo da advocacia e não realiza captação de clientela ou propositura de ações judiciais.',
    notOfficialPolice: 'O relatório gerado no navegador organiza a cronologia dos fatos para facilitar o atendimento, mas não substitui o Registro de Ocorrência oficial perante a Polícia Civil.',
    noFees: 'A plataforma é 100% gratuita, não cobra valores, não possui intermediários financeiros e opera com retenção zero de dados pessoais.',
  },
};
