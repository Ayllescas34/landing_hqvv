/* eslint-disable @typescript-eslint/no-explicit-any */

// Página servida desde la caché de Vercel (ISR): abre rápido aunque el servidor esté
// "dormido". Se regenera al editar contenido en el panel (ver src/lib/revalidate.ts)
// y, por seguridad, como máximo cada hora.
export const revalidate = 3600
export const maxDuration = 60

import { getPayload, type SanitizedConfig } from 'payload'
import configPromise from '@payload-config'
import { Hero } from '@/components/Hero'
import { About } from '@/components/About'
import { Amenities } from '@/components/Amenities'
import { RoomsSection } from '@/components/RoomsSection'
import { GallerySection } from '@/components/GallerySection'
import { ExperiencesSection } from '@/components/ExperiencesSection'
import { ReviewsSection } from '@/components/ReviewsSection'
import { LocationSection } from '@/components/LocationSection'
import { ContactSection } from '@/components/ContactSection'
import { BreakfastInviteSection } from '@/components/BreakfastInviteSection'
import { PromoBannerModal } from '@/components/PromoBannerModal'

async function getSiteData() {
  try {
    const payload = await getPayload({
      config: configPromise as unknown as Promise<SanitizedConfig>,
    })
    const [
      rooms,
      promotions,
      gallery,
      experiences,
      reviews,
      siteSettings,
      heroContent,
      aboutContent,
      breakfastsContent,
    ] = await Promise.all([
      payload.find({ collection: 'rooms', limit: 12, sort: 'order' }),
      payload.find({
        collection: 'promotions',
        where: { active: { equals: true } },
        sort: 'order',
        limit: 10,
      }),
      payload.find({ collection: 'gallery', limit: 40, sort: 'order' }),
      payload.find({ collection: 'experiences', limit: 12, sort: 'order' }),
      payload.find({ collection: 'reviews', limit: 12 }),
      payload.findGlobal({ slug: 'site-settings' }),
      payload.findGlobal({ slug: 'hero-content' }),
      payload.findGlobal({ slug: 'about-content' }),
      payload.findGlobal({ slug: 'breakfasts-content' }),
    ])
    return {
      rooms: rooms.docs as any[],
      promotions: promotions.docs as any[],
      gallery: gallery.docs as any[],
      experiences: experiences.docs as any[],
      reviews: reviews.docs as any[],
      siteSettings: siteSettings as any,
      heroContent: heroContent as any,
      aboutContent: aboutContent as any,
      breakfastsContent: breakfastsContent as any,
    }
  } catch (error) {
    // Lanzar el error hace que Next conserve la última versión buena en caché
    // (o que el build falle) en lugar de guardar una página sin contenido.
    console.error('No se pudo cargar el contenido del CMS', error)
    throw error
  }
}

export default async function HomePage() {
  const data = await getSiteData()

  return (
    <main>
      <Hero data={data?.heroContent} />
      <About data={data?.aboutContent} />
      <Amenities />
      <RoomsSection rooms={data?.rooms ?? []} mode="preview" />
      <BreakfastInviteSection content={data?.breakfastsContent?.teaser} />
      <GallerySection images={data?.gallery ?? []} />
      <ExperiencesSection experiences={data?.experiences ?? []} />
      <ReviewsSection reviews={data?.reviews ?? []} settings={data?.siteSettings} />
      <LocationSection settings={data?.siteSettings} />
      <ContactSection settings={data?.siteSettings} />
      <PromoBannerModal promotions={data?.promotions ?? []} />
    </main>
  )
}
