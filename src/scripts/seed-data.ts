/** Initial data for `pnpm seed` (from the development brief). */

export const settings = {
  brandName: 'ZX Global Technology',
  legalName: 'Zhongxun Zhiguang (Suzhou) Urban Intelligent Technology Co., Ltd.',
  tagline: 'Connecting China’s Technology. Empowering Global Markets.',
  footerAbout:
    'An international trading and technology supply company connecting global customers with China’s electronics manufacturing ecosystem through independent manufacturing partners.',
  contactPerson: 'Li Hongliang',
  phone: '+86 136 0625 7583',
  email: 'sales@zxglobaltech.com',
  enquiryRecipients: 'sales@zxglobaltech.com',
  city: 'Suzhou, Jiangsu Province, China',
  showPendingPlaceholders: true,
}

type Cat = {
  title: string
  slug: string
  icon: string
  summary: string
  intro: string
  types: string[]
  specs?: string[]
  home?: boolean
}

const mifiSpecs = [
  'LTE / 5G bands',
  'Chipset',
  'Wi-Fi standard',
  'Supported users',
  'Battery',
  'SIM type',
  'Interfaces',
  'Dimensions',
  'Packaging',
  'Accessories',
]

export const categories: Cat[] = [
  {
    title: 'Mobile Wi-Fi & MiFi',
    slug: 'mobile-wifi-mifi',
    icon: 'wifi',
    summary: '4G/5G hotspots, pocket Wi-Fi, portable routers and USB modems.',
    intro:
      'Portable connectivity devices for operators, MVNOs, travel-data providers and retail distribution, including customer-branded options through our manufacturing partners.',
    types: ['4G/5G hotspots', 'Pocket Wi-Fi', 'Portable routers', 'USB modems'],
    specs: mifiSpecs,
    home: true,
  },
  {
    title: 'Mobile Phones & Tablets',
    slug: 'mobile-phones-tablets',
    icon: 'phone',
    summary: 'Android smartphones, feature phones, tablets and rugged handhelds.',
    intro: 'Smartphones, feature phones, tablets and rugged handheld devices sourced for distribution, retail and enterprise use.',
    types: ['Android smartphones', 'Feature phones', 'Tablets', 'Rugged handhelds'],
    specs: ['Display', 'Processor / chipset', 'Memory and storage', 'Network bands', 'Operating system', 'Battery', 'Camera', 'SIM type', 'Dimensions', 'Packaging and accessories'],
    home: true,
  },
  {
    title: 'Networking & Broadband',
    slug: 'networking-broadband',
    icon: 'router',
    summary: '4G/5G CPE, Wi-Fi routers, access points, switches and mesh Wi-Fi.',
    intro: 'Fixed-wireless and home or business networking equipment for operators, ISPs and integrators.',
    types: ['4G/5G CPE', 'Wi-Fi routers', 'Access points', 'Switches', 'Repeaters', 'Mesh Wi-Fi'],
    specs: ['Network technology / bands', 'Chipset', 'Wi-Fi standard', 'Ports and interfaces', 'Supported users', 'Antennas', 'Power supply', 'Dimensions', 'Packaging'],
    home: true,
  },
  {
    title: 'GPS & Asset Tracking',
    slug: 'gps-asset-tracking',
    icon: 'gps',
    summary: 'Vehicle telematics, fleet tracking and authorized asset-monitoring devices.',
    intro: 'Telematics and tracking devices for fleet operators, logistics businesses and authorized asset-monitoring applications.',
    types: ['Vehicle telematics', 'Fleet tracking', 'Authorized asset-monitoring devices'],
    specs: ['Positioning system', 'Network / bands', 'Battery', 'Interfaces', 'Ingress protection', 'Operating temperature', 'Dimensions', 'Packaging'],
    home: true,
  },
  {
    title: 'Cables & Connectivity',
    slug: 'cables-connectivity',
    icon: 'cable',
    summary: 'USB-A/USB-C, HDMI, Ethernet, fiber optic, coaxial and industrial cables.',
    intro: 'Cables and connectors for consumer, telecom and industrial requirements.',
    types: ['USB-A / USB-C', 'HDMI', 'Ethernet', 'Fiber optic', 'Coaxial', 'Industrial cables', 'Connectors'],
    specs: ['Cable type', 'Connectors', 'Length', 'Conductor / material', 'Data rate', 'Power rating', 'Jacket', 'Packaging'],
  },
  {
    title: 'Power & Charging',
    slug: 'power-charging',
    icon: 'power',
    summary: 'Power banks, fast chargers, adapters, wireless charging and power stations.',
    intro: 'Charging and portable power products for retail, operator and enterprise channels.',
    types: ['Power banks', 'Fast chargers', 'Travel and wall adapters', 'Wireless charging', 'Portable power stations'],
    specs: ['Capacity', 'Input', 'Output', 'Charging protocols', 'Ports', 'Cell type', 'Dimensions and weight', 'Packaging'],
    home: true,
  },
  {
    title: 'Audio & Multimedia',
    slug: 'audio-multimedia',
    icon: 'audio',
    summary: 'Earbuds, headphones, headsets, Bluetooth speakers and media accessories.',
    intro: 'Personal audio and multimedia accessories for retail and promotional programmes.',
    types: ['Earbuds', 'Headphones', 'Headsets', 'Bluetooth speakers', 'Media accessories'],
    specs: ['Bluetooth version', 'Driver', 'Battery and playtime', 'Charging', 'Microphone', 'Water resistance', 'Packaging'],
  },
  {
    title: 'Smart Wearables',
    slug: 'smart-wearables',
    icon: 'watch',
    summary: 'Smartwatches, fitness bands and connected wearables.',
    intro: 'Smartwatches, fitness bands and other connected wearables.',
    types: ['Smartwatches', 'Fitness bands', 'Connected wearables'],
    specs: ['Display', 'Connectivity', 'Sensors', 'Battery life', 'Water resistance', 'Compatible apps', 'Packaging'],
    home: true,
  },
  {
    title: 'IoT & Smart Technology',
    slug: 'iot-smart-technology',
    icon: 'iot',
    summary: 'IoT gateways, environmental sensors, smart plugs and smart-home devices.',
    intro: 'Connected devices and smart-home products for integrators, operators and retail channels.',
    types: ['IoT gateways', 'Environmental sensors', 'Smart plugs', 'Smart-home devices', 'Automation accessories'],
    specs: ['Connectivity / protocol', 'Power supply', 'Sensors', 'Platform compatibility', 'Interfaces', 'Dimensions', 'Packaging'],
    home: true,
  },
  {
    title: 'Mobile Accessories',
    slug: 'mobile-accessories',
    icon: 'accessories',
    summary: 'Cases, screen protectors, mounts, stands, adapters and USB hubs.',
    intro: 'Everyday mobile accessories for retail and operator accessory ranges.',
    types: ['Cases', 'Screen protectors', 'Mounts', 'Phone stands', 'Adapters', 'USB hubs'],
  },
  {
    title: 'Retail & Business Technology',
    slug: 'retail-business-technology',
    icon: 'pos',
    summary: 'POS terminals, barcode scanners, thermal printers and handheld data terminals.',
    intro: 'Point-of-sale and data-capture hardware for retail, logistics and enterprise operations.',
    types: ['POS terminals', 'Barcode scanners', 'Thermal printers', 'Handheld data terminals'],
    specs: ['Operating system', 'Processor', 'Display', 'Scanning engine', 'Printer', 'Connectivity', 'Battery', 'Ingress protection', 'Packaging'],
    home: true,
  },
  {
    title: 'Computer Accessories',
    slug: 'computer-accessories',
    icon: 'computer',
    summary: 'Keyboards, mice, webcams, SSDs, docking stations and storage.',
    intro: 'Computer peripherals and storage for retail, corporate and education procurement.',
    types: ['Keyboards', 'Mice', 'Webcams', 'SSDs', 'Docking stations', 'Storage', 'Peripherals'],
  },
  {
    title: 'Telecom Accessories',
    slug: 'telecom-accessories',
    icon: 'antenna',
    summary: 'Antennas, RF connectors, test accessories and industrial enclosures.',
    intro: 'Accessories supporting telecom deployment and maintenance.',
    types: ['Antennas', 'RF connectors', 'Telecom test accessories', 'SIM-related accessories', 'Industrial enclosures'],
    specs: ['Frequency range', 'Gain', 'Connector type', 'Impedance', 'Cable length', 'Mounting', 'Ingress protection', 'Packaging'],
  },
]

