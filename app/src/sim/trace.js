// Kod ijrosi (trace) ssenariylari uchun qisqa amallar
export const push = (panel, id, label, c) => ['push', panel, id, label, c]
export const pop = (panel, n = 1) => ['pop', panel, n]
export const move = (id, panel) => ['move', id, panel]
export const del = id => ['del', id]
export const set = (id, label, c) => ['set', id, label, c]
export const log = (t, c) => ['log', t, c]
export const clear = panel => ['clear', panel]
