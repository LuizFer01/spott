/* Ícones simples, desenhados em linha (traço), usados nas páginas do Spott */
window.SPOTT = window.SPOTT || {};
SPOTT.icone = function (nome, tam) {
  const t = tam || 24;
  const p = {
    calendario: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    pessoas: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2A5 5 0 0 1 21 19v1"/>',
    ferramenta: '<path d="M14.5 5.5a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 1-2-2z"/>',
    trocar: '<path d="M4 9h13l-3-3M20 15H7l3 3"/>',
    baixar: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    compartilhar: '<path d="M12 15V4M8 8l4-4 4 4M6 12v8h12v-8"/>',
    alerta: '<path d="M12 4 3 20h18z"/><path d="M12 10v4M12 17v.5"/>',
    cadeado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    cross: '<path d="M5 20h14M8 20V9l4-4 4 4v11M10 14h4"/><circle cx="12" cy="9" r="1"/>',
    boxe: '<path d="M7 11V8a4 4 0 0 1 8 0v1h1a3 3 0 0 1 0 6h-1l-1 4H9l-2-4z"/><path d="M11 15h3"/>',
    jiujitsu: '<path d="M8 4h8l2 6-3 2v8H9v-8L6 10z"/><path d="M6 13h12"/>',
    localizada: '<path d="M9 6v12M15 6v12M4 9v6M20 9v6M9 12h6"/><circle cx="12" cy="4" r="1.5"/>',
    gluteos: '<path d="M7 5c-2 4-2 10 1 14M17 5c2 4 2 10-1 14M12 9c-2 0-4 2-4 5M12 9c2 0 4 2 4 5"/>',
    yoga: '<circle cx="12" cy="5" r="2"/><path d="M12 7v6M5 11l7 2 7-2M8 20l4-7 4 7"/>',
    natacao: '<circle cx="16" cy="6" r="2"/><path d="M4 12l6-3 3 3M3 17c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/>',
    hidro: '<path d="M12 3c3 4 5 6.5 5 9a5 5 0 0 1-10 0c0-2.5 2-5 5-9z"/><path d="M3 20c2 1 4 1 6 0s4-1 6 0 4 1 6 0"/>',
    kids: '<circle cx="12" cy="6" r="3"/><path d="M12 9v6M8 12h8M9 21l3-6 3 6"/>',
    melhoridade: '<circle cx="10" cy="5" r="2"/><path d="M10 7v7l-3 6M10 14l3 6M10 10l4 2M17 10v10"/>',
    personal: '<circle cx="9" cy="7" r="3"/><path d="M3 20c0-4 3-6 6-6M15 11l2 2 4-4"/>',
    musculacao: '<path d="M6 8v8M3 10v4M18 8v8M21 10v4M6 12h12"/>',
    cardio: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
    funcional: '<circle cx="12" cy="5" r="2"/><path d="M12 7v6M8 21l4-8 4 8M6 11l6-2 6 2"/>',
    spinning: '<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M6 17l5-8h5M11 9l3 8M14 6h3"/>',
    lutas: '<path d="M7 11V7a2 2 0 0 1 4 0v3M11 10V6a2 2 0 0 1 4 0v5M15 9a2 2 0 0 1 4 0v4a7 7 0 0 1-7 7h-1a6 6 0 0 1-6-6v-2a2 2 0 0 1 4 0"/>',
    danca: '<circle cx="13" cy="4" r="2"/><path d="M13 6l-2 6 4 3-1 6M11 12l-4 2M13 8l5 1"/>',
    recuperacao: '<path d="M12 21c-5-3-8-6-8-10a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 4-3 7-8 10z"/>',
    pilates: '<circle cx="12" cy="13" r="7"/><path d="M5 13h14"/>',
    mobilidade: '<circle cx="12" cy="4" r="2"/><path d="M4 9h16M12 9v6l-4 6M12 15l4 6"/>',
    hiit: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 2h4"/>',
    corrida: '<circle cx="15" cy="4" r="2"/><path d="M8 21l3-6 3 2v4M6 12l3-3 4 1 3 3 3 1M11 15l1-5"/>',
    whatsapp: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8c-1-.5-1.8-1.3-2.3-2.3l.8-1-1-2z"/>',
    mapa: '<path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z"/><circle cx="12" cy="11" r="2"/>',
    relogio: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    seta: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    fechar: '<path d="M6 6l12 12M18 6L6 18"/>',
    instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="17" cy="7" r=".6"/>',
    check: '<path d="M5 12l4 4 10-10"/>',
    aspas: '<path d="M9 7H6a2 2 0 0 0-2 2v3h5v5H4M20 7h-3a2 2 0 0 0-2 2v3h5v5h-5"/>'
  }[nome] || "";
  return '<svg viewBox="0 0 24 24" width="' + t + '" height="' + t + '" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>";
};
