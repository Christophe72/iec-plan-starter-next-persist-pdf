export type SymbolKind = 'socket'|'lamp'|'switch'|'rj45'|'rcd'|'breaker'|'earth'|'smoke'|'motion'|'board';
export function symbolPath(kind: SymbolKind): string {
  switch(kind){
    case 'socket': return '<g transform="scale(0.18) translate(-176,-176)"><rect x="112" y="112" width="128" height="128" rx="12" /><circle cx="176" cy="176" r="32" /><circle cx="164" cy="170" r="6"/><circle cx="188" cy="170" r="6"/><circle cx="176" cy="188" r="5"/></g>';
    case 'lamp': return '<g transform="scale(0.18) translate(-176,-176)"><circle cx="176" cy="160" r="28"/><path d="M160 188h32"/><path d="M164 196h24"/><path d="M168 204h16"/></g>';
    case 'switch': return '<g transform="scale(0.18)"><path d="M-34 0h36"/><path d="M-4 -8l24 16"/><path d="M20 0h36"/><circle cx="-6" cy="0" r="3"/><circle cx="20" cy="0" r="3"/></g>';
    case 'rj45': return '<g transform="scale(0.18)"><rect x="-16" y="-16" width="32" height="32" rx="4"/><rect x="-10" y="-6" width="20" height="12" rx="2"/><path d="M-8 -4h4M-2 -4h4M4 -4h4"/><path d="M-6 6v-4M-2 6v-4M2 6v-4M6 6v-4"/></g>';
    case 'rcd': return '<g transform="scale(0.18) translate(-176,-176)"><rect x="140" y="120" width="72" height="112" rx="8"/><rect x="148" y="132" width="24" height="16"/><rect x="180" y="132" width="24" height="16"/><path d="M152 180h48"/></g>';
    case 'breaker': return '<g transform="scale(0.18) translate(-176,-176)"><rect x="152" y="120" width="48" height="112" rx="8"/><rect x="156" y="136" width="40" height="20"/></g>';
    case 'earth': return '<g transform="scale(0.18)"><path d="M0 -28v28"/><path d="M-20 8h40"/><path d="M-14 14h28"/><path d="M-8 20h16"/></g>';
    case 'smoke': return '<g transform="scale(0.18)"><circle cx="0" cy="-4" r="16"/><path d="M-12 -4h24"/><circle cx="0" cy="-4" r="3"/></g>';
    case 'motion': return '<g transform="scale(0.18)"><rect x="-16" y="-12" width="32" height="16" rx="3"/><path d="M-28 16c10-10 44-10 56 0"/><circle cx="0" cy="-4" r="3"/></g>';
    case 'board': return '<g transform="scale(0.18) translate(-176,-176)"><rect x="140" y="120" width="72" height="112" rx="6"/><rect x="152" y="140" width="48" height="20" rx="2"/><rect x="152" y="172" width="48" height="20" rx="2"/></g>';
  }
}
export const A4 = { W:210, H:297 };
export const legend = [
  {label:'Prise', kind:'socket', code:'PC'},
  {label:'Lampe', kind:'lamp', code:'L'},
  {label:'Interrupteur', kind:'switch', code:'S'},
  {label:'RJ45', kind:'rj45', code:'RJ'},
  {label:'Différentiel', kind:'rcd', code:'IΔN'},
  {label:'Disjoncteur', kind:'breaker', code:'QF'},
  {label:'Terre', kind:'earth', code:'PE'},
  {label:'Détecteur fumée', kind:'smoke', code:'DF'},
  {label:'Détecteur mouvement', kind:'motion', code:'DM'},
  {label:'Tableau', kind:'board', code:'TGB'},
] as const;
