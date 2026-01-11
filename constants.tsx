
import { Palette, ThemeKey, FieldDefinition } from './types';

export const PALETTES: Record<ThemeKey, Palette> = {
  "Neon Cyberpunk": {
    bg: "bg-[#0D0D0D]",
    card: "bg-[#1A1A1A]",
    text: "text-white",
    accent1: "#FF007F",
    accent2: "#00FFD1",
    inputBg: "bg-[#2A2A2A]",
    inputText: "text-white"
  },
  "Ocean Blue": {
    bg: "bg-[#0A192F]",
    card: "bg-[#112240]",
    text: "text-white",
    accent1: "#64FFDA",
    accent2: "#1D4ED8",
    inputBg: "bg-[#1B2A4E]",
    inputText: "text-white"
  },
  "Forest Night": {
    bg: "bg-[#1B1F1A]",
    card: "bg-[#2C3E2F]",
    text: "text-white",
    accent1: "#88D498",
    accent2: "#4CAF50",
    inputBg: "bg-[#354A39]",
    inputText: "text-white"
  },
  "Sunset Vibes": {
    bg: "bg-[#2B1B27]",
    card: "bg-[#3D2C3E]",
    text: "text-white",
    accent1: "#FF6F61",
    accent2: "#FFD166",
    inputBg: "bg-[#4D3A4F]",
    inputText: "text-white"
  },
  "Minimal Elegant": {
    bg: "bg-[#F8F9FA]",
    card: "bg-white",
    text: "text-slate-800",
    accent1: "#E63946",
    accent2: "#457B9D",
    inputBg: "bg-gray-50",
    inputText: "text-slate-900"
  }
};

export const FIELD_CONFIG: Record<string, FieldDefinition> = {
  chamadoInterno: { 
    label: "Chamado Interno", 
    type: 'text',
    tooltip: "Identificador único do ticket. Essencial para o rastreamento do serviço no sistema central."
  },
  osParceira: { label: "OS ou Chamado Parceira", type: 'text' },
  localPop: { 
    label: "LOCAL ou POP Medição", 
    type: 'text',
    tooltip: "Ponto de presença ou endereço exato onde a falha foi localizada ou a medição realizada."
  },
  causaProblema: { 
    label: "Causa do Problema", 
    type: 'select',
    tooltip: "A classificação correta da falha permite gerar estatísticas precisas para a manutenção preventiva.",
    options: [
      "ACIDENTE DE TRANSITO", "ARMA DE FOGO", "ATENUAÇÃO", "ATIVIDADE DE TERCEIROS",
      "CABO QUEIMADO", "CARGA ALTA", "CURTO-CIRCUITO", "FENÔMENOS DA NATUREZA",
      "FIBRA DOBRADA", "FIBRA TRINCADA", "FOGO NA VEGETAÇÃO", "FURTO", "INCÊNDIO",
      "INSETOS NA CEO", "NÃO IDENTIFICADO", "OUTRO", "PODA", "QUEDA DE ÁRVORE",
      "QUEDA DE BAREIRA", "QUEDA DE POSTE", "READEQUAÇÃO DE CABO", "ROEDORES",
      "SABOTAGEM", "SUPORTE BAP", "TROCA DE POSTE", "VANDALISMO", "MANUTENÇÃO PREVENTIVA",
      "FALHA DE EQUIPAMENTO ÓPTICO", "FADIGA DE MATERIAL"
    ]
  },
  fibraUtilizada: { 
    label: "Fibra Utilizada", 
    type: 'checkbox',
    options: ["6FO", "8FO", "12FO", "24FO", "36FO", "48FO", "72FO", "96FO", "144FO", "288FO"]
  },
  fusoes: { label: "Qtd. de Fusões", type: 'text' },
  localizacao: { label: "Localização (Google Maps)", type: 'text' },
  acaoExecutada: { 
    label: "Ação Executada", 
    type: 'textarea'
  },
  observacoes: {
    label: "Observações",
    type: 'textarea'
  },
  materialUtilizado: { 
    label: "Material Utilizado", 
    type: 'checkbox',
    options: ["BAP", "FIBRA", "ALÇAS", "PLAQUETAS", "TUBETES", "CEO"],
    optionTooltips: {
      "BAP": "Fita de aço inox para fixação de ferragens e reservas em postes.",
      "FIBRA": "Cabo óptico lançado para reparo ou expansão (informar metragem no campo de quantidade).",
      "ALÇAS": "Alças pré-formadas para ancoragem e sustentação mecânica do cabo.",
      "PLAQUETAS": "Etiquetas de identificação visual da operadora no poste.",
      "TUBETES": "Protetores plásticos para emendas de fibra óptica por fusão.",
      "CEO": "Caixa de Emenda Óptica, local de abrigo e proteção das fusões."
    }
  }
};
