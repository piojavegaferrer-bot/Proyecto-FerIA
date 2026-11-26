/** Id aleatorio para el navegador. No usa crypto.randomUUID porque no existe en http (p. ej. IP de la red local). */
export const nuevoId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
