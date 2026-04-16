/**
 * Convierte un texto arbitrario en un slug URL-safe.
 * Maneja caracteres especiales, acentos y espacios en español.
 *
 * @example generateSlug('Acme Corporación S.A.') // 'acme-corporacion-sa'
 */
export function generateSlug(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // elimina diacríticos (á→a, ñ→n, etc.)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '') // elimina caracteres no alfanuméricos
    .replace(/[\s_]+/g, '-')      // espacios y guiones bajos → guión
    .replace(/-+/g, '-')           // colapsa guiones múltiples
    .replace(/^-+|-+$/g, '');     // elimina guiones al inicio/fin
}
