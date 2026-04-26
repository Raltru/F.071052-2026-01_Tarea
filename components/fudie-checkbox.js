/**
 * Componente container - Checkbox
 * Gestiona estado interno y emite eventos
 * Patrón similar a: /src/day-04/productos/list.js
 */
import { events } from '../util.js';

export class FudieCheckbox extends HTMLElement {
  static observedAttributes = ['label', 'description', 'checked', 'disabled'];

  #checked = false;
  #disabled = false;
  #disposables = [];
  #template = null;
  #input = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.#createTemplate();
  }

  connectedCallback() {
    this.#checked = this.hasAttribute('checked');
    this.#disabled = this.hasAttribute('disabled');

    this.#render();
    this.#input = this.shadowRoot.querySelector('input');

    // Listener para cambios del checkbox
    this.#disposables.push(
      events(this.#input, 'change', (ev) => this.#handleChange(ev))
    );

    // Listener para reset del formulario padre
    const form = this.closest('form');
    if (form) {
      this.#disposables.push(
        events(form, 'reset', () => {
          this.#checked = false;
          this.#render();
        })
      );
    }
  }

  disconnectedCallback() {
    // Patrón de disposables: ejecutar todas las limpiezas
    this.#disposables.forEach((dispose) => dispose());
    this.#disposables = [];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'checked')  this.#checked  = newValue !== null;
    if (name === 'disabled') this.#disabled = newValue !== null;

    if (this.isConnected) {
      this.#render();
      // Re-conectar listener si el input cambió
      if (this.#input && name === 'disabled') {
        this.#input.disabled = this.#disabled;
      }
    }
  }

  get checked() {
    return this.#checked;
  }

  set checked(value) {
    this.#checked = Boolean(value);
    if (this.isConnected) {
      this.#render();
    }
  }

  #handleChange(ev) {
    this.#checked = ev.target.checked;
    this.#render();

    // Patrón de comunicación: CustomEvent con bubbles + composed
    this.dispatchEvent(
      new CustomEvent('fudie-change', {
        detail: { checked: this.#checked },
        bubbles: true,
        composed: true,
      })
    );
  }

  #createTemplate() {
    this.#template = document.createElement('template');
    this.#template.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: system-ui, sans-serif;
        }
        :host([disabled]) {
          opacity: 0.5;
          pointer-events: none;
        }
        label {
          display: inline-flex;
          align-items: flex-start;
          gap: 10px;
          cursor: pointer;
        }
        input[type="checkbox"] {
          width: 18px;
          height: 18px;
          margin-top: 2px;
          cursor: pointer;
          accent-color: #2563eb;
          flex-shrink: 0;
        }
        .texts {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .label-text {
          font-size: 0.95rem;
          font-weight: 500;
          color: #111827;
        }
        .description {
          font-size: 0.8rem;
          color: #6b7280;
        }
      </style>
      <label>
        <input type="checkbox" />
        <div class="texts">
          <span class="label-text"></span>
          <span class="description"></span>
        </div>
      </label>
    `;
  }

  #render() {
    this.shadowRoot.innerHTML = '';
    const clone = this.#template.content.cloneNode(true);

    const input = clone.querySelector('input');
    input.checked = this.#checked;
    input.disabled = this.#disabled;

    const labelText = clone.querySelector('.label-text');
    labelText.textContent = this.getAttribute('label') ?? '';
    if (!labelText.textContent) {
      labelText.style.display = 'none';
    }

    const description = clone.querySelector('.description');
    description.textContent = this.getAttribute('description') ?? '';
    if (!description.textContent) {
      description.style.display = 'none';
    }

    this.shadowRoot.appendChild(clone);
  }
}

customElements.define('fudie-checkbox', FudieCheckbox);
