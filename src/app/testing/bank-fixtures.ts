import { BankRaw, RateRaw } from '../models/bank.models';

export function rawBank(overrides: Partial<BankRaw> = {}): BankRaw {
  return {
    ispb: '00000000',
    name: 'BCO DO BRASIL S.A.',
    code: 1,
    fullName: 'Banco do Brasil S.A.',
    logo_url: null,
    headquarters_address: {
      street: 'SAUN QUADRA 5',
      number: null,
      complement: null,
      district: 'ASA NORTE',
      city: 'BRASÍLIA',
      state: 'DF',
      zipCode: '70040-912',
    },
    ...overrides,
  };
}

export function rawBanks(): BankRaw[] {
  return [
    rawBank(),
    rawBank({ ispb: '60746948', name: 'BCO BRADESCO S.A.', fullName: 'Banco Bradesco S.A.', code: 237, headquarters_address: { street: null, number: null, complement: null, district: null, city: 'OSASCO', state: 'SP', zipCode: null } }),
    rawBank({ ispb: '60701190', name: 'ITAÚ UNIBANCO S.A.', fullName: 'Itaú Unibanco S.A.', code: 341, headquarters_address: { street: null, number: null, complement: null, district: null, city: 'SÃO PAULO', state: 'SP', zipCode: null } }),
    rawBank({ ispb: '00360305', name: 'CAIXA ECONOMICA FEDERAL', fullName: 'Caixa Econômica Federal', code: 104 }),
    rawBank({ ispb: '18236120', name: 'NU PAGAMENTOS S.A.', fullName: 'Nu Pagamentos S.A. - Instituição de Pagamento', code: 260, headquarters_address: { street: null, number: null, complement: null, district: null, city: 'SÃO PAULO', state: 'SP', zipCode: null } }),
    rawBank({ ispb: '12345678', name: 'INSTITUICAO SEM COMPE', fullName: 'Instituição Sem COMPE', code: null, headquarters_address: null }),
  ];
}

export function rawRates(): RateRaw[] {
  return [
    { nome: 'IPCA', valor: 4.82 },
    { nome: 'Selic', valor: 13.75 },
    { nome: 'CDI', valor: 13.65 },
  ];
}
