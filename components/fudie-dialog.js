/**
 * Componente container - Dialog
 * Maneja elemento nativo <dialog> y emite eventos
 * Patrón similar a: /src/day-04/carrito/carrito.js
 */
import { events } from '../util.js';

export class FudieDialog extends HTMLElement {
  static observedAttributes = ['show-close', 'size', 'close-label'];

  #disposables = [];
  #template = null;
  #dialog = null;
  #closeBtn = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.#createTemplate();
  }

  connectedCallback() {
    this.#render();
    this.#dialog = this.shadowRoot.querySelector('dialog');
    this.#closeBtn = this.shadowRoot.querySelector('.close-btn');

    // Patrón de disposables: registrar todos los listeners para limpiar después
    this.#disposables.push(
      events(this.#dialog, 'close', () => this.#handleDialogClose())
    );

    this.#disposables.push(
      events(this.#dialog, 'click', (ev) => this.#handleBackdropClick(ev))
    );

    if (this.#closeBtn) {
      this.#disposables.push(
        events(this.#closeBtn, 'click', () => this.close())
      );
    }
  }

  disconnectedCallback() {
    // Ejecutar todas las funciones de cleanup
    this.#disposables.forEach((dispose) => dispose());
    this.#disposables = [];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (this.isConnected) {
      this.#render();
    }
  }

  showModal() {
    this.#dialog?.showModal();
  }

  close(returnValue = '') {
    this.#dialog?.close(returnValue);
  }

  #handleDialogClose() {
    // Patrón de comunicación: CustomEvent con bubbles + composed
    this.dispatchEvent(
      new CustomEvent('fudie-close', {
        detail: { returnValue: this.#dialog.returnValue },
        bubbles: true,
        composed: true,
      })
    );
  }

  #handleBackdropClick(ev) {
    // Cerrar si se hace clic fuera del contenido (en el backdrop)
    if (ev.target === this.#dialog) {
      this.close();
    }
  }

  #createTemplate() {
    this.#template = document.createElement('template');
    this.#template.innerHTML = `
      <style>
        :host { display: contents; }

        dialog {
          border: none;
          border-radius: 12px;
          padding: 0;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          max-width: 90vw;
          width: var(--dialog-width, 480px);
          position: relative;
        }

        dialog[data-size="sm"] { --dialog-width: 320px; }
        dialog[data-size="md"] { --dialog-width: 480px; }
        dialog[data-size="lg"] { --dialog-width: 640px; }
        dialog[data-size="xl"] { --dialog-width: 800px; }

        dialog::backdrop { background: rgba(0, 0, 0, 0.45); }

        .inner {
          padding: 24px;
          position: relative;
        }

        .close-btn {
          position: absolute;
          top: 12px;
          right: 12px;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 1.1rem;
          color: #6b7280;
          padding: 6px;
          border-radius: 6px;
          line-height: 1;
          transition: background 0.15s;
        }

        .close-btn:hover {
          background: #f3f4f6;
          color: #111827;
        }

        ::slotted([slot="header"]) {
          display: block;
          font-size: 1.1rem;
          font-weight: 600;
          color: #111827;
          margin-bottom: 12px;
        }

        ::slotted([slot="body"]) {
          display: block;
          color: #374151;
          line-height: 1.6;
          margin-bottom: 20px;
        }

        ::slotted([slot="footer"]) {
          display: flex;
          gap: 8px;
          justify-content: flex-end;
        }
      </style>

      <dialog>
        <div class="inner">
          <button class="close-btn" aria-label="Cerrar">✕</button>
          <slot name="header"></slot>
          <slot name="body"></slot>
          <slot name="footer"></slot>
        </div>
      </dialog>
    `;
  }

  #render() {
    this.shadowRoot.innerHTML = '';
    const clone = this.#template.content.cloneNode(true);

    const dialog = clone.querySelector('dialog');
    const size = this.getAttribute('size') ?? 'md';
    dialog.setAttribute('data-size', size);

    const closeBtn = clone.querySelector('.close-btn');
    if (!this.hasAttribute('show-close')) {
      closeBtn.style.display = 'none';
    } else {
      const closeLabel = this.getAttribute('close-label') ?? 'Cerrar';
      closeBtn.setAttribute('aria-label', closeLabel);
    }

    this.shadowRoot.appendChild(clone);
  }
}

customElements.define('fudie-dialog', FudieDialog);
