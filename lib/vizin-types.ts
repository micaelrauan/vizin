export type UserRole = 'Morador(a)' | 'Portaria' | 'Síndico';

export type AppRoute =
  | 'inicio'
  | 'comunicados'
  | 'visitantes'
  | 'reservas'
  | 'ocorrencias'
  | 'encomendas'
  | 'financeiro'
  | 'perfil'
  | 'portaria-inicio'
  | 'portaria-visitantes'
  | 'portaria-encomendas'
  | 'sindico-inicio'
  | 'sindico-comunicados'
  | 'sindico-ocorrencias';

export type AuthScreen = 'splash' | 'login' | 'signup';

export interface ResidentUser {
  name: string;
  shortName: string;
  email: string;
  cpf: string;
  phone: string;
  condominium: string;
  block: string;
  apartment: string;
  role: UserRole;
}

export type NoticeCategory = 'Avisos' | 'Eventos' | 'Manutenção';

export interface NoticeItem {
  id: string;
  title: string;
  category: NoticeCategory;
  dateLabel: string;
  author: string;
  summary: string;
  fullText: string;
  important?: boolean;
  read?: boolean;
}

export type VisitorStatus = 'Aguardando' | 'Concluída';

export interface VisitorItem {
  id: string;
  name: string;
  document: string;
  visitDate: string;
  expectedTime: string;
  displayDate: string;
  status: VisitorStatus;
  code: string;
  type?: 'visitor' | 'delivery';
  apartment?: string;
}

export type SpaceId = 'salao' | 'churrasqueira' | 'quadra' | 'gourmet';
export type ShiftOption = 'Manhã' | 'Tarde' | 'Noite';

export interface SpaceInfo {
  id: SpaceId;
  name: string;
  capacity: string;
  rules: string;
}

export interface ReservationItem {
  id: string;
  spaceId: SpaceId;
  spaceName: string;
  year: number;
  month: number;
  day: number;
  shift: ShiftOption;
  residentName: string;
  isOwn: boolean;
}

export type OccurrenceCategory = 'Barulho' | 'Manutenção' | 'Segurança';
export type OccurrenceStatus = 'Em análise' | 'Em andamento' | 'Concluída';

export interface OccurrenceItem {
  id: string;
  code: string;
  title: string;
  category: OccurrenceCategory;
  description: string;
  dateLabel: string;
  status: OccurrenceStatus;
  images: string[];
  adminNote?: string;
}

export type PackageStatus = 'Aguardando' | 'Retirada';

export interface PackageItem {
  id: string;
  title: string;
  carrier: string;
  recipient: string;
  apartment: string;
  arrivalLabel: string;
  status: PackageStatus;
  pickupCode: string;
}

export type InvoiceStatus = 'Em aberto' | 'Pago';

export interface InvoiceItem {
  id: string;
  monthLabel: string;
  amount: number;
  status: InvoiceStatus;
  dueDateLabel: string;
  paidDateLabel?: string;
  barcode: string;
  pixCode: string;
}

export interface NotificationPrefs {
  avisosUrgentes: boolean;
  chegadaEncomendas: boolean;
  lembreteReservas: boolean;
  vencimentoBoletos: boolean;
}

export interface PrivacyPrefs {
  mostrarNoDiretorio: boolean;
  autorizacaoRapidaPortaria: boolean;
  receberResumoMensal: boolean;
}
