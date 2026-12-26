import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, shareReplay } from 'rxjs';
import { Bank, BankRaw, Rate, RateRaw } from '../models/bank.models';
import { mapBanks, mapRates } from '../utils/bank-utils';

export const BANKS_API = 'https://brasilapi.com.br/api/banks/v1';
export const RATES_API = 'https://brasilapi.com.br/api/taxas/v1';

@Injectable({ providedIn: 'root' })
export class BrasilApiService {
  private readonly http = inject(HttpClient);
  private banks$?: Observable<Bank[]>;
  private rates$?: Observable<Rate[]>;

  getBanks(refresh = false): Observable<Bank[]> {
    if (!this.banks$ || refresh) {
      this.banks$ = this.http.get<BankRaw[]>(BANKS_API).pipe(map(mapBanks), shareReplay(1));
    }
    return this.banks$;
  }

  getRates(refresh = false): Observable<Rate[]> {
    if (!this.rates$ || refresh) {
      this.rates$ = this.http.get<RateRaw[]>(RATES_API).pipe(map(mapRates), shareReplay(1));
    }
    return this.rates$;
  }
}
