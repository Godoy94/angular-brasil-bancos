import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BANKS_API, RATES_API } from '../../services/brasil-api.service';
import { ClipboardService } from '../../services/clipboard.service';
import { rawBanks, rawRates } from '../../testing/bank-fixtures';
import { BanksPageComponent } from './banks-page';

describe('BanksPageComponent', () => {
  let fixture: ComponentFixture<BanksPageComponent>;
  let component: BanksPageComponent;
  let httpMock: HttpTestingController;
  const copied: string[] = [];

  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const rows = () => el().querySelectorAll('.bank').length;
  const names = () =>
    Array.from(el().querySelectorAll('.bank__text strong')).map((n) => n.textContent?.trim());

  const flushBanks = (body: unknown = rawBanks()) => {
    httpMock.expectOne(BANKS_API).flush(body as object);
    fixture.detectChanges();
  };
  const flushRates = (body: unknown = rawRates()) => {
    httpMock.expectOne(RATES_API).flush(body as object);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    localStorage.clear();
    copied.length = 0;
    await TestBed.configureTestingModule({
      imports: [BanksPageComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ClipboardService,
          useValue: {
            copy: async (text: string) => {
              copied.push(text);
              return true;
            },
          },
        },
      ],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(BanksPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('mostra carregamento e depois bancos e indicadores', () => {
    expect(el().textContent).toContain('Carregando bancos');
    flushBanks();
    flushRates();
    expect(rows()).toBe(6);
    expect(el().querySelectorAll('.rate').length).toBe(3);
    expect(el().textContent).toContain('13,75%');
  });

  it('seleciona o primeiro banco por padrão', () => {
    flushBanks();
    flushRates();
    expect(el().querySelector('.detail h2')?.textContent).toBe('Banco do Brasil S.A.');
  });

  it('busca instantaneamente por nome', () => {
    flushBanks();
    flushRates();
    component.searchControl.setValue('bradesco');
    fixture.detectChanges();
    expect(names()).toEqual(['Banco Bradesco S.A.']);
  });

  it('busca por código COMPE', () => {
    flushBanks();
    flushRates();
    component.searchControl.setValue('341');
    fixture.detectChanges();
    expect(names()).toEqual(['Itaú Unibanco S.A.']);
  });

  it('usa busca rápida', () => {
    flushBanks();
    flushRates();
    component.quickSearch('Caixa');
    fixture.detectChanges();
    expect(names()).toEqual(['Caixa Econômica Federal']);
  });

  it('filtra bancos sem código COMPE', () => {
    flushBanks();
    flushRates();
    component.setFilter('sem-codigo');
    fixture.detectChanges();
    expect(names()).toEqual(['Instituição Sem COMPE']);
  });

  it('mostra estado vazio e limpa busca', () => {
    flushBanks();
    flushRates();
    component.searchControl.setValue('zzzz');
    fixture.detectChanges();
    expect(el().textContent).toContain('Nenhum banco encontrado');
    el().querySelector<HTMLButtonElement>('.list .state .btn')!.click();
    fixture.detectChanges();
    expect(rows()).toBe(6);
  });

  it('mostra estado vazio quando a API retorna lista vazia', () => {
    flushBanks([]);
    flushRates();
    expect(el().textContent).toContain('Nenhum banco disponível no momento');
  });

  it('mostra erro e permite tentar novamente', () => {
    httpMock.expectOne(BANKS_API).flush('x', { status: 500, statusText: 'Erro' });
    flushRates();
    expect(el().querySelector('[role="alert"]')?.textContent).toContain('Não foi possível carregar');
    el().querySelector<HTMLButtonElement>('.state--error .btn')!.click();
    fixture.detectChanges();
    flushBanks();
    expect(rows()).toBe(6);
  });

  it('mostra erro dos indicadores sem afetar a lista', () => {
    flushBanks();
    httpMock.expectOne(RATES_API).flush('x', { status: 503, statusText: 'Erro' });
    fixture.detectChanges();
    expect(el().textContent).toContain('Indicadores indisponíveis');
    expect(rows()).toBe(6);
    el().querySelector<HTMLButtonElement>('.rates__status--error .btn')!.click();
    fixture.detectChanges();
    flushRates();
    expect(el().querySelectorAll('.rate').length).toBe(3);
  });

  it('favorita bancos e filtra favoritos', () => {
    flushBanks();
    flushRates();
    el().querySelectorAll<HTMLButtonElement>('.bank .fav')[2].click();
    fixture.detectChanges();
    expect(component.favorites.count()).toBe(1);
    component.setFilter('favoritos');
    fixture.detectChanges();
    expect(rows()).toBe(1);
    expect(el().querySelector('.detail__favs')?.textContent).toContain('Bradesco');
  });

  it('copia código COMPE e ISPB do banco selecionado', async () => {
    flushBanks();
    flushRates();
    const buttons = el().querySelectorAll<HTMLButtonElement>('.detail .copy');
    buttons[0].click();
    await fixture.whenStable();
    fixture.detectChanges();
    buttons[1].click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(copied).toEqual(['001', '00000000']);
    expect(el().querySelector('.detail')?.textContent).toContain('Copiado!');
  });

  it('ordena por nome', () => {
    flushBanks();
    flushRates();
    component.setSort('nome');
    fixture.detectChanges();
    expect(names()[0]).toBe('Banco Bradesco S.A.');
  });
});
