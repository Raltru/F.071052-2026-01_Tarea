import { events } from '../util.js';

export class FudieButton extends HTMLElement {
  static observedAttributes = ['tipo', 'deshabilitado'];

  #template = null;
  #disposables = [];
  #boton = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.#crearTemplate();
  }

  connectedCallback() {
    this.#renderizar();
    this.#boton = this.shadowRoot.querySelector('button');

    this.#disposables.push(
      events(this.#boton, 'click', () => this.#alClick())
    );
  }

  disconnectedCallback() {
    this.#disposables.forEach((limpiar) => limpiar());
    this.#disposables = [];
  }

  #alClick() {
    this.dispatchEvent(
      new CustomEvent('boton-click', {
        detail: { etiqueta: this.textContent },
        bubbles: true,
        composed: true,
      })
    );
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      this.#renderizar();
    }
  }

  #crearTemplate() {
    this.#template = document.createElement('template');
    this.#template.innerHTML = `
      <style>
        :host {
          display: inline-block;
        }
        button {
          padding: 10px 20px;
          border-radius: 6px;
          border: none;
          font-size: 0.95rem;
          font-family: inherit;
          cursor: pointer;
          transition: all 0.15s;
          font-weight: 500;
        }
        :host([tipo="primario"]) button {
          background: #2563eb;
          color: white;
        }
        :host([tipo="primario"]) button:hover {
          background: #1d4ed8;
        }
        :host([tipo="secundario"]) button {
          background: white;
          color: #111827;
          border: 1px solid #d1d5db;
        }
        :host([tipo="secundario"]) button:hover {
          background: #f3f4f6;
        }
        :host([tipo="peligro"]) button {
          background: #dc2626;
          color: white;
        }
        :host([tipo="peligro"]) button:hover {
          background: #b91c1c;
        }
        :host([deshabilitado]) button {
          opacity: 0.5;
          cursor: not-allowed;
          pointer-events: none;
        }
      </style>
      <button></button>
    `;
  }

  #renderizar() {
    this.shadowRoot.innerHTML = '';
    const clon = this.#template.content.cloneNode(true);

    const boton = clon.querySelector('button');
    boton.textContent = this.textContent;

    if (this.hasAttribute('deshabilitado')) {
      boton.disabled = true;
    }

    this.shadowRoot.appendChild(clon);
  }
}

customElements.define('fudie-button', FudieButton);
