import { rawBank, rawBanks, rawRates } from '../testing/bank-fixtures';
import {
  formatCode,
  formatIspb,
  formatPercent,
  initials,
  locationLabel,
  mapBank,
  mapBanks,
  mapRates,
  normalizeText,
  searchBanks,
  sortBanks,
} from './bank-utils';

describe('bank-utils', () => {
  const banks = () => mapBanks(rawBanks());

  it('normaliza texto removendo acentos', () => {
    expect(normalizeText('  Itaú Econômica ')).toBe('itau economica');
    expect(normalizeText(null)).toBe('');
  });

  it('formata código COMPE com três dígitos', () => {
    expect(formatCode(1)).toBe('001');
    expect(formatCode(341)).toBe('341');
    expect(formatCode(null)).toBe('—');
  });

  it('formata ISPB com oito dígitos', () => {
    expect(formatIspb('360305')).toBe('00360305');
    expect(formatIspb(null)).toBe('00000000');
  });

  it('mapeia banco bruto com endereço', () => {
    const b = mapBank(rawBank());
    expect(b.codeLabel).toBe('001');
    expect(b.city).toBe('BRASÍLIA');
    expect(b.state).toBe('DF');
    expect(b.fullName).toBe('Banco do Brasil S.A.');
  });

  it('usa o nome curto quando não há nome completo e ignora entradas vazias', () => {
    expect(mapBank(rawBank({ fullName: null })).fullName).toBe('BCO DO BRASIL S.A.');
    expect(mapBanks(null)).toEqual([]);
    expect(mapBanks(rawBanks()).length).toBe(6);
  });

  it('busca por nome ignorando acentos', () => {
    expect(searchBanks(banks(), 'itau').map((b) => b.code)).toEqual([341]);
    expect(searchBanks(banks(), 'economica').map((b) => b.code)).toEqual([104]);
  });

  it('busca por código COMPE e ISPB', () => {
    expect(searchBanks(banks(), '237').map((b) => b.ispb)).toEqual(['60746948']);
    expect(searchBanks(banks(), '001').map((b) => b.ispb)).toEqual(['00000000']);
    expect(searchBanks(banks(), '18236120').map((b) => b.code)).toEqual([260]);
  });

  it('retorna todos quando a busca está vazia', () => {
    expect(searchBanks(banks(), '   ').length).toBe(6);
    expect(searchBanks(banks(), 'xyzxyz').length).toBe(0);
  });

  it('ordena por código (sem código no fim) e por nome', () => {
    const byCode = sortBanks(banks(), 'codigo');
    expect(byCode.map((b) => b.code)).toEqual([1, 104, 237, 260, 341, null]);
    const byName = sortBanks(banks(), 'nome');
    expect(byName[0].fullName).toBe('Banco Bradesco S.A.');
  });

  it('mapeia e ordena indicadores Selic, CDI e IPCA', () => {
    const rates = mapRates(rawRates());
    expect(rates.map((r) => r.label)).toEqual(['SELIC', 'CDI', 'IPCA']);
    expect(rates[0].description).toContain('Taxa básica');
    expect(mapRates(undefined)).toEqual([]);
  });

  it('formata percentual em pt-BR', () => {
    expect(formatPercent(13.75)).toBe('13,75%');
    expect(formatPercent(5)).toBe('5,00%');
  });

  it('monta localização e iniciais', () => {
    const [bb, , , , , semSede] = banks();
    expect(locationLabel(bb)).toBe('Brasília · DF');
    expect(locationLabel(semSede)).toBe('Sede não informada');
    expect(initials(bb)).toBe('BA');
  });
});
