import { events } from '../util.js';

export class FudieToolbar extends HTMLElement {
  static observedAttributes = ['vertical'];

  #disposables = [];
  #template = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.#crearTemplate();
  }

  connectedCallback() {
    this.#renderizar();

    const botones = this.shadowRoot.querySelectorAll('button');
    botones.forEach((btn, indice) => {
      this.#disposables.push(
        events(btn, 'click', (ev) => this.#alClickear(ev, indice))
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

  #alClickear(ev, indice) {
    const boton = ev.target;
    const etiqueta = boton.textContent;

    this.dispatchEvent(
      new CustomEvent('toolbar-accion', {
        detail: { indice, etiqueta },
        bubbles: true,
        composed: true,
      })
    );
  }

  #crearTemplate() {
    this.#template = document.createElement('template');
    this.#template.innerHTML = `
      <style>
        :host {
          display: block;
        }
        :host([vertical]) {
          --direccion: column;
        }
        :host(:not([vertical])) {
          --direccion: row;
        }
        .toolbar {
          display: flex;
          flex-direction: var(--direccion);
          gap: 6px;
          align-items: flex-start;
          padding: 12px;
          background: #f3f4f6;
          border-radius: 8px;
        }
        button {
          padding: 8px 16px;
          border: 1px solid #d1d5db;
          background: white;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.875rem;
          font-family: inherit;
          transition: background 0.15s;
        }
        button:hover {
          background: #e5e7eb;
        }
        button:active {
          background: #d1d5db;
        }
      </style>
      <div class="toolbar">
        <button>Editar</button>
        <button>Guardar</button>
        <button>Eliminar</button>
        <button>Cancelar</button>
      </div>
    `;
  }

  #renderizar() {
    this.shadowRoot.innerHTML = '';
    const clon = this.#template.content.cloneNode(true);
    this.shadowRoot.appendChild(clon);
  }
}

customElements.define('fudie-toolbar', FudieToolbar);
