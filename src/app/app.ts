import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <header class="site-header">
      <div class="site-header__inner">
        <div class="brand">
          <span class="brand__logo" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="28" height="28">
              <path d="M16 3 29 10H3L16 3Z" fill="#fbbf24" />
              <rect x="5" y="12" width="4" height="12" rx="1" fill="#fff" />
              <rect x="14" y="12" width="4" height="12" rx="1" fill="#fff" />
              <rect x="23" y="12" width="4" height="12" rx="1" fill="#fff" />
              <rect x="3" y="26" width="26" height="3" rx="1" fill="#fbbf24" />
            </svg>
          </span>
          <span>
            <strong>Brasil Bancos</strong>
            <small>Diretório de instituições · COMPE e ISPB</small>
          </span>
        </div>
        <a class="site-header__link" href="https://brasilapi.com.br/docs#tag/BANKS" target="_blank" rel="noopener"
          >BrasilAPI ↗</a
        >
      </div>
    </header>
    <router-outlet />
    <footer class="site-footer">
      <p>
        Dados públicos da <a href="https://brasilapi.com.br/" target="_blank" rel="noopener">BrasilAPI</a>
        (bancos e taxas). Projeto de portfólio sem vínculo oficial com o Banco Central.
      </p>
    </footer>
  `,
  styles: `
    .site-header {
      background: linear-gradient(115deg, #0b1230, #1e2a78 55%, #3b4fd8);
      color: #fff;
    }
    .site-header__inner {
      max-width: 1240px;
      margin: 0 auto;
      padding: 16px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .brand__logo {
      display: grid;
      place-items: center;
      width: 46px;
      height: 46px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.12);
    }
    .brand strong {
      display: block;
      font-family: 'Space Grotesk', sans-serif;
      font-size: 1.4rem;
      line-height: 1.1;
    }
    .brand small {
      opacity: 0.85;
      font-size: 0.82rem;
    }
    .site-header__link {
      color: #fff;
      font-weight: 600;
      text-decoration: none;
      border: 1px solid rgba(255, 255, 255, 0.45);
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 0.85rem;
    }
    .site-footer {
      text-align: center;
      color: var(--muted);
      font-size: 0.88rem;
      padding: 20px;
      border-top: 1px solid var(--border);
      margin-top: 30px;
    }
  `,
})
export class App {}
