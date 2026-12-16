export interface PrototypeTenant {
  id: string;
  slug: string;
  name: string;
  segment: string;
  planName: string;
  membersUsed: number;
  membersLimit: number;
  role: 'Owner' | 'Admin';
}

export interface PrototypeCustomer {
  id: string;
  name: string;
  segment: string;
  contactEmail: string;
  status: 'ATIVO' | 'ARQUIVADO';
  openOpportunities: number;
  totalSettledCents: number;
}

export type OpportunityStage = 'NOVA' | 'QUALIFICADA' | 'PROPOSTA' | 'GANHA' | 'PERDIDA';

export interface PrototypeOpportunity {
  id: string;
  title: string;
  customerName: string;
  stage: OpportunityStage;
  ownerName: string;
  amountCents: number;
  expectedCloseDate: string;
}

export type TransactionKind = 'RECEITA' | 'DESPESA';
export type TransactionStatus = 'PENDENTE' | 'LIQUIDADO' | 'CANCELADO';

export interface PrototypeTransaction {
  id: string;
  description: string;
  category: string;
  kind: TransactionKind;
  status: TransactionStatus;
  dueDate: string;
  amountCents: number;
  note?: string;
}

export interface PrototypeCategorySummary {
  name: string;
  kind: TransactionKind;
  entriesCount: number;
  settledCents: number;
}

export const PROTOTYPE_TENANTS: readonly PrototypeTenant[] = [
  {
    id: 'tenant-demo-01',
    slug: 'oficina-horizonte',
    name: 'Oficina Horizonte Serviços',
    segment: 'Serviços Técnicos B2B',
    planName: 'Plano Pro (simulado)',
    membersUsed: 4,
    membersLimit: 10,
    role: 'Owner',
  },
  {
    id: 'tenant-demo-02',
    slug: 'nortesul-comercio',
    name: 'NorteSul Comércio Técnico',
    segment: 'Comércio & Peças',
    planName: 'Plano Starter (simulado)',
    membersUsed: 2,
    membersLimit: 3,
    role: 'Admin',
  },
];

export const PROTOTYPE_CUSTOMERS: readonly PrototypeCustomer[] = [
  {
    id: 'cust-01',
    name: 'Construtora Vale Claro Ltda',
    segment: 'Engenharia & Obras',
    contactEmail: 'operacoes@valeclaro.exemplo.invalid',
    status: 'ATIVO',
    openOpportunities: 2,
    totalSettledCents: 1_840_000,
  },
  {
    id: 'cust-02',
    name: 'Clínica MedCentro Integrada',
    segment: 'Saúde & Clínicas',
    contactEmail: 'financeiro@medcentro.exemplo.invalid',
    status: 'ATIVO',
    openOpportunities: 1,
    totalSettledCents: 960_000,
  },
  {
    id: 'cust-03',
    name: 'Distribuidora Serra Azul S/A',
    segment: 'Logística & Comércio',
    contactEmail: 'compras@serraazul.exemplo.invalid',
    status: 'ATIVO',
    openOpportunities: 1,
    totalSettledCents: 1_425_000,
  },
  {
    id: 'cust-04',
    name: 'Studio ArqForma Projetos',
    segment: 'Serviços Profissionais',
    contactEmail: 'contato@arqforma.exemplo.invalid',
    status: 'ATIVO',
    openOpportunities: 1,
    totalSettledCents: 510_000,
  },
  {
    id: 'cust-05',
    name: 'Comercial Pinheiros Antigo ME',
    segment: 'Varejo Regional',
    contactEmail: 'arquivo@pinheiros.exemplo.invalid',
    status: 'ARQUIVADO',
    openOpportunities: 0,
    totalSettledCents: 380_000,
  },
];

export const PROTOTYPE_OPPORTUNITIES: readonly PrototypeOpportunity[] = [
  {
    id: 'opp-01',
    title: 'Contrato anual de manutenção preventiva',
    customerName: 'Construtora Vale Claro Ltda',
    stage: 'PROPOSTA',
    ownerName: 'Camila Rocha',
    amountCents: 1_480_000,
    expectedCloseDate: '2026-12-28',
  },
  {
    id: 'opp-02',
    title: 'Adequação elétrica de filial centro',
    customerName: 'Clínica MedCentro Integrada',
    stage: 'QUALIFICADA',
    ownerName: 'Rafael Mendes',
    amountCents: 720_000,
    expectedCloseDate: '2027-01-12',
  },
  {
    id: 'opp-03',
    title: 'Plano trimestral de inspeção técnica',
    customerName: 'Distribuidora Serra Azul S/A',
    stage: 'GANHA',
    ownerName: 'Camila Rocha',
    amountCents: 950_000,
    expectedCloseDate: '2026-12-10',
  },
  {
    id: 'opp-04',
    title: 'Vistoria estrutural de galpão anexo',
    customerName: 'Construtora Vale Claro Ltda',
    stage: 'NOVA',
    ownerName: 'Rafael Mendes',
    amountCents: 460_000,
    expectedCloseDate: '2027-01-20',
  },
  {
    id: 'opp-05',
    title: 'Consultoria de padronização operacional',
    customerName: 'Studio ArqForma Projetos',
    stage: 'PROPOSTA',
    ownerName: 'Camila Rocha',
    amountCents: 390_000,
    expectedCloseDate: '2027-01-05',
  },
];

export const PROTOTYPE_TRANSACTIONS: readonly PrototypeTransaction[] = [
  {
    id: 'tx-101',
    description: 'Mensalidade contrato manutenção — Serra Azul',
    category: 'Serviços Recorrentes',
    kind: 'RECEITA',
    status: 'LIQUIDADO',
    dueDate: '2026-12-10',
    amountCents: 950_000,
  },
  {
    id: 'tx-102',
    description: 'Parcela 2/3 obra técnica — Vale Claro',
    category: 'Projetos & Serviços',
    kind: 'RECEITA',
    status: 'LIQUIDADO',
    dueDate: '2026-12-12',
    amountCents: 1_120_000,
  },
  {
    id: 'tx-103',
    description: 'Compra de insumos elétricos certificados',
    category: 'Insumos Operacionais',
    kind: 'DESPESA',
    status: 'LIQUIDADO',
    dueDate: '2026-12-13',
    amountCents: 418_500,
  },
  {
    id: 'tx-104',
    description: 'Infraestrutura de nuvem e licenças técnicas',
    category: 'Infraestrutura & Software',
    kind: 'DESPESA',
    status: 'LIQUIDADO',
    dueDate: '2026-12-14',
    amountCents: 189_000,
  },
  {
    id: 'tx-105',
    description: 'Atendimento emergencial — Clínica MedCentro',
    category: 'Projetos & Serviços',
    kind: 'RECEITA',
    status: 'PENDENTE',
    dueDate: '2026-12-22',
    amountCents: 640_000,
  },
  {
    id: 'tx-106',
    description: 'Estorno parcial por ajuste de escopo — Vale Claro',
    category: 'Estornos & Ajustes',
    kind: 'DESPESA',
    status: 'LIQUIDADO',
    dueDate: '2026-12-15',
    amountCents: 120_000,
    note: 'Preserva histórico do lançamento original #tx-102',
  },
  {
    id: 'tx-107',
    description: 'Orçamento duplicado de locação de equipamento',
    category: 'Insumos Operacionais',
    kind: 'DESPESA',
    status: 'CANCELADO',
    dueDate: '2026-12-18',
    amountCents: 95_000,
    note: 'Cancelado antes da liquidação',
  },
];

export const PROTOTYPE_CATEGORIES: readonly PrototypeCategorySummary[] = [
  {
    name: 'Projetos & Serviços',
    kind: 'RECEITA',
    entriesCount: 2,
    settledCents: 1_120_000,
  },
  {
    name: 'Serviços Recorrentes',
    kind: 'RECEITA',
    entriesCount: 1,
    settledCents: 950_000,
  },
  {
    name: 'Insumos Operacionais',
    kind: 'DESPESA',
    entriesCount: 2,
    settledCents: 418_500,
  },
  {
    name: 'Infraestrutura & Software',
    kind: 'DESPESA',
    entriesCount: 1,
    settledCents: 189_000,
  },
  {
    name: 'Estornos & Ajustes',
    kind: 'DESPESA',
    entriesCount: 1,
    settledCents: 120_000,
  },
];
