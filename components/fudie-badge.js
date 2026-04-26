/**
 * Componente presentacional - Badge
 * Patrón similar a: /src/day-04/productos/item.js
 */
export class FudieBadge extends HTMLElement {
  static observedAttributes = ['variant', 'dot'];

  #template = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.#createTemplate();
  }

  connectedCallback() {
    this.#render();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (this.isConnected) {
      this.#render();
    }
  }

  #createTemplate() {
    this.#template = document.createElement('template');
    this.#template.innerHTML = `
      <style>
        :host {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 2px 10px;
          border-radius: 999px;
          font-size: 0.75rem;
          font-weight: 600;
          font-family: system-ui, sans-serif;
          white-space: nowrap;
        }
        :host([variant="success"]) { background: #d1fae5; color: #065f46; }
        :host([variant="warning"]) { background: #fef3c7; color: #92400e; }
        :host([variant="error"])   { background: #fee2e2; color: #991b1b; }
        :host([variant="info"])    { background: #dbeafe; color: #1e40af; }
        :host([variant="neutral"]) { background: #f3f4f6; color: #374151; }
        .dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
          flex-shrink: 0;
        }
      </style>
      <div class="badge">
        <span class="dot"></span>
        <slot></slot>
      </div>
    `;
  }

  #render() {
    this.shadowRoot.innerHTML = '';
    const clone = this.#template.content.cloneNode(true);

    // Mostrar/ocultar el dot según atributo
    const dotEl = clone.querySelector('.dot');
    if (!this.hasAttribute('dot')) {
      dotEl.style.display = 'none';
    }

    this.shadowRoot.appendChild(clone);
  }
}

customElements.define('fudie-badge', FudieBadge);
