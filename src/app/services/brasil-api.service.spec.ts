import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { rawBanks, rawRates } from '../testing/bank-fixtures';
import { BANKS_API, BrasilApiService, RATES_API } from './brasil-api.service';
import { FAVORITES_KEY, FavoritesService } from './favorites.service';

describe('BrasilApiService', () => {
  let service: BrasilApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(BrasilApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('baixa e mapeia bancos', () => {
    let count = 0;
    service.getBanks().subscribe((b) => (count = b.length));
    httpMock.expectOne(BANKS_API).flush(rawBanks());
    expect(count).toBe(6);
  });

  it('usa cache de bancos e permite atualizar', () => {
    service.getBanks().subscribe();
    httpMock.expectOne(BANKS_API).flush(rawBanks());
    service.getBanks().subscribe();
    httpMock.expectNone(BANKS_API);
    service.getBanks(true).subscribe();
    httpMock.expectOne(BANKS_API).flush([]);
  });

  it('baixa e ordena indicadores', () => {
    let labels: string[] = [];
    service.getRates().subscribe((r) => (labels = r.map((x) => x.label)));
    httpMock.expectOne(RATES_API).flush(rawRates());
    expect(labels).toEqual(['SELIC', 'CDI', 'IPCA']);
  });

  it('propaga erro HTTP', () => {
    let failed = false;
    service.getRates().subscribe({ error: () => (failed = true) });
    httpMock.expectOne(RATES_API).flush('x', { status: 500, statusText: 'Erro' });
    expect(failed).toBe(true);
  });
});

describe('FavoritesService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('alterna favoritos', () => {
    const svc = TestBed.inject(FavoritesService);
    svc.toggle('00000000');
    svc.toggle('60701190');
    expect(svc.ispbs()).toEqual(['00000000', '60701190']);
    svc.toggle('00000000');
    expect(svc.has('00000000')).toBe(false);
    expect(svc.count()).toBe(1);
  });

  it('persiste, restaura, ignora inválidos e limpa', () => {
    TestBed.inject(FavoritesService).toggle('60746948');
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]')).toEqual(['60746948']);
    TestBed.resetTestingModule();
    expect(TestBed.inject(FavoritesService).has('60746948')).toBe(true);
    localStorage.setItem(FAVORITES_KEY, '{x');
    TestBed.resetTestingModule();
    expect(TestBed.inject(FavoritesService).count()).toBe(0);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(['a', 'a', 3, '']));
    TestBed.resetTestingModule();
    const svc = TestBed.inject(FavoritesService);
    expect(svc.ispbs()).toEqual(['a']);
    svc.clear();
    expect(localStorage.getItem(FAVORITES_KEY)).toBe('[]');
  });
});
