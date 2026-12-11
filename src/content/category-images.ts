import { categories as seedCategories } from '@/scripts/seed-data'

/**
 * Category and sourcing-option pictures stored in /public, from the Website Image Catalogue (11 December 2026).
 * An image uploaded for the category in the admin takes priority; categories without either show their icon.
 *
 * Images under /catalogue are scene photographs (shown full-bleed); the older ones are cut-outs on white.
 * Power & Charging, Mobile Accessories and Telecom Accessories have no catalogue images yet.
 */
const dir = '/catalogue'

export const categoryImages: Record<string, string> = {
  'mobile-wifi-mifi': `${dir}/01-mifi-01-mobile-wi-fi-mifi-category-overview.webp`,
  'mobile-phones-tablets': `${dir}/02-phones-01-mobile-phones-tablets-category-overview.webp`,
  'networking-broadband': `${dir}/03-networking-01-networking-broadband-category-overview.webp`,
  'gps-asset-tracking': `${dir}/04-gps-01-gps-asset-tracking-category-overview.webp`,
  'cables-connectivity': `${dir}/05-cables-01-cables-connectivity-category-overview.webp`,
  'power-charging': '/powerbank.webp',
  'audio-multimedia': `${dir}/07-audio-01-audio-multimedia-category-overview.webp`,
  'smart-wearables': `${dir}/08-wearables-01-smart-wearables-category-overview.webp`,
  'iot-smart-technology': `${dir}/09-iot-01-iot-smart-technology-category-overview.webp`,
  'mobile-accessories': '/phoneholder.webp',
  'retail-business-technology': `${dir}/11-retail-01-retail-business-technology-category-overview.webp`,
  'computer-accessories': `${dir}/12-computer-01-computer-accessories-category-overview.webp`,
  'telecom-accessories': '/telecom.webp',
}

/** True for full-scene photographs, which fill their frame instead of sitting on a light panel. */
export const isScenePhoto = (src: string) => src.startsWith(`${dir}/`)

/** Sourcing-option images per category, in the same order as the category's product types in seed-data. */
const typeImageFiles: Record<string, string[]> = {
  'mobile-wifi-mifi': ['01-mifi-02-4g-5g-hotspots', '01-mifi-03-pocket-wi-fi', '01-mifi-04-portable-routers', '01-mifi-05-usb-modems'],
  'mobile-phones-tablets': [
    '02-phones-02-android-smartphones',
    '02-phones-03-feature-phones',
    '02-phones-04-tablets',
    '02-phones-05-rugged-handhelds',
  ],
  'networking-broadband': [
    '03-networking-02-4g-5g-cpe',
    '03-networking-03-wi-fi-routers',
    '03-networking-04-access-points',
    '03-networking-05-switches',
    '03-networking-06-repeaters',
    '03-networking-07-mesh-wi-fi',
  ],
  'gps-asset-tracking': [
    '04-gps-02-vehicle-telematics',
    '04-gps-03-fleet-tracking',
    '04-gps-04-authorized-asset-monitoring-devices',
  ],
  'cables-connectivity': [
    '05-cables-02-usb-a-usb-c',
    '05-cables-03-hdmi',
    '05-cables-04-ethernet',
    '05-cables-05-fiber-optic',
    '05-cables-06-coaxial',
    '05-cables-07-industrial-cables',
    '05-cables-08-connectors',
  ],
  'audio-multimedia': [
    '07-audio-02-earbuds',
    '07-audio-03-headphones',
    '07-audio-04-headsets',
    '07-audio-05-bluetooth-speakers',
    '07-audio-06-media-accessories',
  ],
  'smart-wearables': ['08-wearables-02-smartwatches', '08-wearables-03-fitness-bands', '08-wearables-04-connected-wearables'],
  'iot-smart-technology': [
    '09-iot-02-iot-gateways',
    '09-iot-03-environmental-sensors',
    '09-iot-04-smart-plugs',
    '09-iot-05-smart-home-devices',
    '09-iot-06-automation-accessories',
  ],
  'retail-business-technology': [
    '11-retail-02-pos-terminals',
    '11-retail-03-barcode-scanners',
    '11-retail-04-thermal-printers',
    '11-retail-05-handheld-data-terminals',
  ],
  'computer-accessories': [
    '12-computer-02-keyboards',
    '12-computer-03-mice',
    '12-computer-04-webcams',
    '12-computer-05-ssds',
    '12-computer-06-docking-stations',
    '12-computer-07-storage',
    '12-computer-08-peripherals',
  ],
}

const typeKey = (slug: string, name: string) => `${slug}|${name.trim().toLowerCase()}`

// Keyed by both the English and Chinese product-type names, so either locale finds the image.
const typeImages = new Map<string, string>()
for (const c of seedCategories) {
  typeImageFiles[c.slug]?.forEach((file, i) => {
    for (const name of [c.types[i], c.zh.productTypes[i]]) {
      if (name) typeImages.set(typeKey(c.slug, name), `${dir}/${file}.webp`)
    }
  })
}

/** The picture for a sourcing option (product type) of a category, if there is one. */
export function productTypeImage(categorySlug: string, name: string): string | undefined {
  return typeImages.get(typeKey(categorySlug, name))
}
