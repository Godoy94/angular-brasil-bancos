import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Bank, BankFilter, BankSort, Rate } from '../../models/bank.models';
import { BrasilApiService } from '../../services/brasil-api.service';
import { ClipboardService } from '../../services/clipboard.service';
import { FavoritesService } from '../../services/favorites.service';
import {
  formatPercent,
  initials,
  locationLabel,
  searchBanks,
  sortBanks,
} from '../../utils/bank-utils';

export const PAGE_SIZE = 24;
export const QUICK_SEARCHES = ['Banco do Brasil', 'Itaú', 'Bradesco', 'Caixa', 'Nubank', 'Santander', 'Inter', 'BTG'];

@Component({
  selector: 'app-banks-page',
  imports: [ReactiveFormsModule],
  templateUrl: './banks-page.html',
  styleUrl: './banks-page.scss',
})
export class BanksPageComponent implements OnInit {
  private readonly api = inject(BrasilApiService);
  private readonly clipboard = inject(ClipboardService);
  private readonly destroyRef = inject(DestroyRef);
  readonly favorites = inject(FavoritesService);

  readonly quickSearches = QUICK_SEARCHES;
  readonly searchControl = new FormControl('', { nonNullable: true });

  readonly banks = signal<Bank[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly rates = signal<Rate[]>([]);
  readonly ratesLoading = signal(false);
  readonly ratesError = signal<string | null>(null);

  readonly query = signal('');
  readonly filter = signal<BankFilter>('todos');
  readonly sort = signal<BankSort>('codigo');
  readonly limit = signal(PAGE_SIZE);
  readonly selectedIspb = signal<string | null>(null);
  readonly copied = signal<string | null>(null);
  readonly copyFailed = signal(false);

  readonly formatPercent = formatPercent;
  readonly locationLabel = locationLabel;
  readonly initials = initials;

  readonly filtered = computed(() => {
    let list = searchBanks(this.banks(), this.query());
    const f = this.filter();
    if (f === 'com-codigo') list = list.filter((b) => b.code !== null);
    if (f === 'sem-codigo') list = list.filter((b) => b.code === null);
    if (f === 'favoritos') list = list.filter((b) => this.favorites.has(b.ispb));
    return sortBanks(list, this.sort());
  });

  readonly visible = computed(() => this.filtered().slice(0, this.limit()));
  readonly hasMore = computed(() => this.filtered().length > this.limit());

  readonly selected = computed<Bank | null>(() => {
    const list = this.filtered();
    const ispb = this.selectedIspb();
    return list.find((b) => b.ispb === ispb) ?? list[0] ?? null;
  });

  readonly stats = computed(() => ({
    total: this.banks().length,
    withCode: this.banks().filter((b) => b.code !== null).length,
    states: new Set(this.banks().map((b) => b.state).filter(Boolean)).size,
  }));

  readonly favoriteBanks = computed(() =>
    this.banks().filter((b) => this.favorites.has(b.ispb)),
  );

  ngOnInit(): void {
    this.searchControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.query.set(value);
        this.limit.set(PAGE_SIZE);
      });
    this.loadBanks();
    this.loadRates();
  }

  loadBanks(refresh = false): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .getBanks(refresh)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (banks) => {
          this.banks.set(banks);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.error.set('Não foi possível carregar a lista de bancos. Tente novamente.');
        },
      });
  }

  loadRates(refresh = false): void {
    this.ratesLoading.set(true);
    this.ratesError.set(null);
    this.api
      .getRates(refresh)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rates) => {
          this.rates.set(rates);
          this.ratesLoading.set(false);
        },
        error: () => {
          this.ratesLoading.set(false);
          this.ratesError.set('Indicadores indisponíveis no momento.');
        },
      });
  }

  quickSearch(term: string): void {
    this.searchControl.setValue(term);
  }

  clearSearch(): void {
    this.searchControl.setValue('');
  }

  setFilter(filter: BankFilter): void {
    this.filter.set(filter);
    this.limit.set(PAGE_SIZE);
  }

  setSort(sort: string): void {
    this.sort.set(sort === 'nome' ? 'nome' : 'codigo');
  }

  showMore(): void {
    this.limit.update((n) => n + PAGE_SIZE);
  }

  select(bank: Bank): void {
    this.selectedIspb.set(bank.ispb);
  }

  toggleFavorite(bank: Bank, event?: Event): void {
    event?.stopPropagation();
    this.favorites.toggle(bank.ispb);
  }

  async copy(label: string, value: string): Promise<void> {
    const ok = await this.clipboard.copy(value);
    this.copyFailed.set(!ok);
    this.copied.set(ok ? label : null);
    if (ok) {
      setTimeout(() => {
        if (this.copied() === label) this.copied.set(null);
      }, 1800);
    }
  }

  hideBrokenLogo(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
  }
}
