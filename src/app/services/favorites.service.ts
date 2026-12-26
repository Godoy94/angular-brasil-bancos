import { Injectable, computed, signal } from '@angular/core';

export const FAVORITES_KEY = 'brasil-bancos:favoritos';

function read(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((x): x is string => typeof x === 'string' && x.trim() !== ''))];
  } catch {
    return [];
  }
}

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly state = signal<string[]>(read());
  readonly ispbs = this.state.asReadonly();
  readonly count = computed(() => this.state().length);

  has(ispb: string): boolean {
    return this.state().includes(ispb);
  }

  toggle(ispb: string): void {
    this.set(this.has(ispb) ? this.state().filter((i) => i !== ispb) : [...this.state(), ispb]);
  }

  clear(): void {
    this.set([]);
  }

  private set(list: string[]): void {
    this.state.set(list);
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(list));
    } catch {
      // armazenamento indisponível
    }
  }
}
