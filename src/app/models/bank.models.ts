export interface BankAddress {
  street: string | null;
  number: string | null;
  complement: string | null;
  district: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
}

export interface BankRaw {
  ispb: string;
  name: string;
  code: number | null;
  fullName: string | null;
  logo_url?: string | null;
  headquarters_address?: BankAddress | null;
}

export interface Bank {
  ispb: string;
  name: string;
  fullName: string;
  code: number | null;
  codeLabel: string;
  city: string | null;
  state: string | null;
  logoUrl: string | null;
  searchText: string;
}

export interface RateRaw {
  nome: string;
  valor: number;
}

export interface Rate {
  name: string;
  value: number;
  label: string;
  description: string;
}

export type BankFilter = 'todos' | 'com-codigo' | 'sem-codigo' | 'favoritos';
export type BankSort = 'codigo' | 'nome';
