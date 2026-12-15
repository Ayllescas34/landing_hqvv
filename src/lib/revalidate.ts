import { revalidatePath } from 'next/cache'
import type { CollectionConfig, GlobalConfig } from 'payload'

/**
 * Las páginas públicas se sirven desde la caché de Vercel (ISR) para que abran
 * rápido aunque nadie las haya visitado en horas. Cuando se edita algo en el
 * panel, estas funciones las regeneran para que el cambio se vea de inmediato.
 */
const PUBLIC_PATHS = ['/', '/habitaciones', '/desayunos']

export function revalidatePublicPages() {
  for (const path of PUBLIC_PATHS) {
    try {
      revalidatePath(path)
    } catch {
      // Fuera de Next.js (scripts, migraciones de Payload) no hay caché que invalidar.
    }
  }
}

/** Agrega a una colección hooks que regeneran las páginas al crear, editar o borrar. */
export function withRevalidate(collection: CollectionConfig): CollectionConfig {
  return {
    ...collection,
    hooks: {
      ...collection.hooks,
      afterChange: [
        ...(collection.hooks?.afterChange ?? []),
        ({ doc }) => {
          revalidatePublicPages()
          return doc
        },
      ],
      afterDelete: [
        ...(collection.hooks?.afterDelete ?? []),
        ({ doc }) => {
          revalidatePublicPages()
          return doc
        },
      ],
    },
  }
}

/** Igual que withRevalidate, para los contenidos globales (hero, ajustes, etc.). */
export function withRevalidateGlobal(global: GlobalConfig): GlobalConfig {
  return {
    ...global,
    hooks: {
      ...global.hooks,
      afterChange: [
        ...(global.hooks?.afterChange ?? []),
        ({ doc }) => {
          revalidatePublicPages()
          return doc
        },
      ],
    },
  }
}
