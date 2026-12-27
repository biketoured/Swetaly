import { ROUTE } from './route.mjs';
export const REGION_OF = id => ({ evvoia: 2, skyros: 2, elafonisos: 3, sfaktiria: 3, sapientza: 3, thasos: 10, samothraki: 10, ammouliani: 9, gioura: 7, 'kyra-panagia': 7, peristera: 7, alonnisos: 7, skopelos: 7, skiathos: 7, kythira: 1, antikythira: 1 })[id] ?? { kyk: 12, dod: 12, bor: 11, kri: 13, sar: 1, ion: 5 }[ROUTE.find(r => r.id === id).sea];
