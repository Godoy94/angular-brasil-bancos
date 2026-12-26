import { Bank, BankRaw, Rate, RateRaw } from '../models/bank.models';

export function normalizeText(value: string | null | undefined): string {
  return (value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function formatCode(code: number | null | undefined): string {
  if (code === null || code === undefined || Number.isNaN(code)) return '—';
  return String(code).padStart(3, '0');
}

export function formatIspb(ispb: string | null | undefined): string {
  return onlyDigits(ispb ?? '').padStart(8, '0');
}

export function mapBank(raw: BankRaw): Bank {
  const fullName = (raw.fullName || raw.name || '').trim();
  const name = (raw.name || fullName).trim();
  const code = typeof raw.code === 'number' ? raw.code : null;
  const address = raw.headquarters_address ?? null;
  return {
    ispb: formatIspb(raw.ispb),
    name,
    fullName,
    code,
    codeLabel: formatCode(code),
    city: address?.city ?? null,
    state: address?.state ?? null,
    logoUrl: raw.logo_url ?? null,
    searchText: normalizeText(`${name} ${fullName} ${address?.city ?? ''} ${address?.state ?? ''}`),
  };
}

export function mapBanks(raw: BankRaw[] | null | undefined): Bank[] {
  return (raw ?? []).filter((b) => b && (b.ispb || b.name)).map(mapBank);
}

/**
 * Busca instantânea por nome (sem acentos), código COMPE ou ISPB.
 * Termos numéricos casam com código/ISPB; termos textuais com nome e cidade.
 */
export function searchBanks(banks: Bank[], query: string): Bank[] {
  const q = normalizeText(query);
  if (!q) return banks;
  const digits = onlyDigits(q);
  const numeric = digits.length > 0 && digits.length === q.replace(/[\s.-]/g, '').length;
  return banks.filter((b) => {
    if (numeric) {
      const codeMatch = b.code !== null && (String(b.code) === digits || b.codeLabel === digits);
      return codeMatch || b.ispb.includes(digits);
    }
    return q.split(/\s+/).every((term) => b.searchText.includes(term));
  });
}

export function sortBanks(banks: Bank[], sort: 'codigo' | 'nome'): Bank[] {
  const list = [...banks];
  if (sort === 'nome') {
    return list.sort((a, b) => a.fullName.localeCompare(b.fullName, 'pt-BR'));
  }
  return list.sort((a, b) => {
    if (a.code === null && b.code === null) return a.fullName.localeCompare(b.fullName, 'pt-BR');
    if (a.code === null) return 1;
    if (b.code === null) return -1;
    return a.code - b.code;
  });
}

const RATE_INFO: Record<string, string> = {
  selic: 'Taxa básica de juros da economia, definida pelo Copom.',
  cdi: 'Referência para investimentos de renda fixa, próxima da Selic.',
  ipca: 'Índice oficial de inflação do Brasil, medido pelo IBGE.',
};

export function mapRates(raw: RateRaw[] | null | undefined): Rate[] {
  const order = ['selic', 'cdi', 'ipca'];
  return (raw ?? [])
    .filter((r) => r && typeof r.valor === 'number')
    .map((r) => {
      const key = normalizeText(r.nome);
      return {
        name: r.nome,
        value: r.valor,
        label: r.nome.toUpperCase(),
        description: RATE_INFO[key] ?? 'Indicador econômico.',
      };
    })
    .sort((a, b) => {
      const ia = order.indexOf(normalizeText(a.name));
      const ib = order.indexOf(normalizeText(b.name));
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
}

export function formatPercent(value: number): string {
  return `${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
}

export function locationLabel(bank: Bank): string {
  if (bank.city && bank.state) return `${titleCase(bank.city)} · ${bank.state}`;
  return bank.state ?? (bank.city ? titleCase(bank.city) : 'Sede não informada');
}

export function titleCase(value: string): string {
  return value
    .toLowerCase()
    .split(/\s+/)
    .map((w) => (w.length > 2 ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(' ');
}

export function initials(bank: Bank): string {
  const words = bank.fullName
    .replace(/[^\p{L}\p{N} ]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !['de', 'do', 'da', 'sa', 'ltda'].includes(w.toLowerCase()));
  return (words[0]?.slice(0, 2) ?? bank.fullName.slice(0, 2)).toUpperCase();
}
