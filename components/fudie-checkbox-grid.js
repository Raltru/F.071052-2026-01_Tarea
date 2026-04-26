import { events } from '../util.js';

export class FudieCheckboxGrid extends HTMLElement {
  static observedAttributes = ['titulo', 'rango'];

  #seleccionados = [];
  #disposables = [];
  #template = null;
  #contenedor = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.#crearTemplate();
  }

  connectedCallback() {
    this.#renderizar();
    this.#contenedor = this.shadowRoot.querySelector('.grid');

    const botones = this.shadowRoot.querySelectorAll('.item');
    botones.forEach((btn, i) => {
      this.#disposables.push(
        events(btn, 'click', () => this.#alSeleccionar(i))
      );
    });
  }

  disconnectedCallback() {
    this.#disposables.forEach((limpiar) => limpiar());
    this.#disposables = [];
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      this.#renderizar();
    }
  }

  get seleccionados() {
    return this.#seleccionados;
  }

  #alSeleccionar(indice) {
    const valor = indice + 1;

    if (this.#seleccionados.includes(valor)) {
      this.#seleccionados = this.#seleccionados.filter(v => v !== valor);
    } else {
      this.#seleccionados.push(valor);
    }

    this.#seleccionados.sort((a, b) => a - b);

    this.#actualizarUI();

    this.dispatchEvent(
      new CustomEvent('checkbox-cambio', {
        detail: { seleccionados: this.#seleccionados },
        bubbles: true,
        composed: true,
      })
    );
  }

  #actualizarUI() {
    const botones = this.shadowRoot.querySelectorAll('.item');
    botones.forEach((btn, i) => {
      const valor = i + 1;
      if (this.#seleccionados.includes(valor)) {
        btn.classList.add('seleccionado');
      } else {
        btn.classList.remove('seleccionado');
      }
    });
  }

  #crearTemplate() {
    this.#template = document.createElement('template');
    this.#template.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: system-ui, sans-serif;
        }
        .titulo {
          font-size: 0.9rem;
          font-weight: 600;
          color: #111827;
          margin-bottom: 16px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(70px, 1fr));
          gap: 12px;
        }
        .item {
          width: 100%;
          aspect-ratio: 1;
          border: 2px solid #e5e7eb;
          border-radius: 8px;
          background: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
          font-weight: 600;
          color: #6b7280;
          transition: all 0.15s;
        }
        .item:hover {
          border-color: #d1d5db;
        }
        .item.seleccionado {
          background: #dc2626;
          border-color: #dc2626;
          color: white;
        }
      </style>
      <div class="titulo"></div>
      <div class="grid"></div>
    `;
  }

  #renderizar() {
    this.shadowRoot.innerHTML = '';
    const clon = this.#template.content.cloneNode(true);

    const titulo = clon.querySelector('.titulo');
    titulo.textContent = this.getAttribute('titulo') ?? 'Selecciona';

    const rango = parseInt(this.getAttribute('rango')) || 6;

    const grid = clon.querySelector('.grid');
    for (let i = 0; i < rango; i++) {
      const item = document.createElement('button');
      item.className = 'item';
      item.type = 'button';
      item.textContent = i + 1;

      if (this.#seleccionados.includes(i + 1)) {
        item.classList.add('seleccionado');
      }

      grid.appendChild(item);
    }

    this.shadowRoot.appendChild(clon);
  }
}

customElements.define('fudie-checkbox-grid', FudieCheckboxGrid);
