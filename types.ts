
export interface FormData {
  chamadoInterno: string;
  osParceira: string;
  localPop: string;
  causaProblema: string;
  fibraUtilizada: string[];
  fusoes: string;
  localizacao: string;
  acaoExecutada: string;
  observacoes: string;
  materialUtilizado: string[]; 
  quantidadesMaterial: Record<string, string>;
  observacoesMaterial: Record<string, string>;
}

export type ThemeKey = 'Neon Cyberpunk' | 'Ocean Blue' | 'Forest Night' | 'Sunset Vibes' | 'Minimal Elegant';

export interface Palette {
  bg: string;
  card: string;
  text: string;
  accent1: string;
  accent2: string;
  inputBg: string;
  inputText: string;
}

export interface HistoryItem extends FormData {
  id: string;
  timestamp: number;
}

export type FieldType = 'text' | 'select' | 'checkbox' | 'textarea' | 'date';

export interface FieldDefinition {
  label: string;
  type: FieldType;
  options?: string[];
  tooltip?: string;
  optionTooltips?: Record<string, string>;
}
