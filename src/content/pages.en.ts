/**
 * English page content. Edit text here; the layout of each page is the list of sections.
 * Chinese translations go in pages.zh.ts (any page not translated there shows in English).
 */
import { doc, h, p, ul } from './rich'
import type { Block, PageContent } from './types'

const quote = { label: 'Request a Quotation', href: '/contact#enquiry', variant: 'primary' as const }

const whoWeServe: Block = {
  blockType: 'tagList',
  eyebrow: 'Who we serve',
  heading: 'Built for B2B buyers',
  tone: 'grey',
  tags: [
    { icon: 'antenna', label: 'Telecom operators', image: '/telecom.jpeg' },
    { icon: 'package', label: 'Distributors and wholesalers', image: '/wholesale.webp' },
    { icon: 'pos', label: 'Retail chains', image: '/retail.webp' },
    { icon: 'users', label: 'Enterprise procurement teams', image: '/procurement.webp' },
    { icon: 'gps', label: 'Fleet and logistics businesses', image: '/logistics.webp' },
    { icon: 'iot', label: 'Smart technology integrators', image: '/smart-technology.webp' },
  ],
}

const closingCta: Block = {
  blockType: 'cta',
  heading: 'Let’s Build Your Next Technology Solution.',
  text: 'Tell us what you need, your target market and your order requirements. Let us help you identify suitable options.',
  links: [quote],
}

const pageList: (PageContent & { slug: string })[] = [
  {
    title: 'Home',
    slug: 'home',
    meta: {
      title: 'ZX Global Technology | Technology Sourcing & Supply from China',
      description:
        'Your sourcing and supply partner for electronics, telecommunications devices, smart technologies and customized product solutions from China.',
    },
    layout: [
      {
        blockType: 'hero',
        variant: 'home',
        eyebrow: 'Technology sourcing & supply',
        heading: 'Connecting China’s Technology. Empowering Global Markets.',
        lead: 'Your sourcing and supply partner for electronics, telecommunications devices, smart technologies and customized product solutions.',
        body: 'Discover a smarter way to source from China. We connect international businesses with independent manufacturing partners, helping customers select suitable products, coordinate branding and arrange international delivery.',
        links: [
          { label: 'Explore Our Products', href: '/products', variant: 'primary' },
          { label: 'Request a Quotation', href: '/contact#enquiry', variant: 'secondary' },
        ],
        image: '/gadgets.webp',
      },
      {
        blockType: 'categoryGrid',
        eyebrow: 'Product categories',
        heading: 'Featured product categories',
        intro:
          'Explore mobile Wi-Fi and MiFi, smartphones and tablets, network equipment, GPS and asset tracking, cables, charging solutions, smart wearables, IoT, audio and business technology.',
        limit: 8,
        links: [{ label: 'Explore Products', href: '/products', variant: 'secondary' }],
      },
      {
        blockType: 'featureGrid',
        eyebrow: 'How we work',
        heading: 'One partner from sourcing to delivery',
        columns: '4',
        tone: 'light',
        items: [
          { icon: 'sourcing', image: '/catalogue/14-factory-02-product-assembly.webp', title: 'Factory Sourcing', text: 'Access a range of independent manufacturing partners and sourcing options.' },
          { icon: 'quality', image: '/catalogue/14-factory-03-quality-control-testing.webp', title: 'Quality Coordination', text: 'Align products with agreed specifications and arrange inspection requirements.' },
          { icon: 'branding', image: '/catalogue/14-factory-04-oem-branding-and-packaging.webp', title: 'Customized Branding', text: 'Create customer-branded products and packaging through manufacturing partners.' },
          { icon: 'shipping', image: '/catalogue/14-factory-06-international-shipment.webp', title: 'International Supply', text: 'Coordinate export and shipping arrangements for overseas customers.' },
        ],
      },
      whoWeServe,
      {
        blockType: 'banner',
        eyebrow: 'Private label · OEM & ODM',
        heading: 'Your Brand. Our Sourcing Network.',
        text: 'Bring your next branded device to market with coordinated product selection, customization, packaging and manufacturing through independent factories.',
        links: [{ label: 'Explore OEM & ODM Solutions', href: '/oem-odm', variant: 'primary' }],
        image: '/oemodm.webp',
        tone: 'dark',
      },
      closingCta,
    ],
  },
  {
    title: 'About Us',
    slug: 'about',
    meta: {
      description:
        'An international trading and technology supply company connecting global customers with China’s electronics manufacturing ecosystem.',
    },
    layout: [
      {
        blockType: 'hero',
        variant: 'page',
        eyebrow: 'About us',
        heading: 'Your Technology Sourcing Partner in China',
        lead: 'Zhongxun Zhiguang (Suzhou) Urban Intelligent Technology Co., Ltd. is an international trading and technology supply company focused on connecting global customers with China’s electronics manufacturing ecosystem.',
        links: [quote],
        image: '/suzhou.webp',
      },
      {
        blockType: 'split',
        eyebrow: 'Our business model',
        heading: 'A single commercial point of contact',
        paragraphs: [
          'Through cooperation with independent manufacturers, we source and supply telecommunications products, consumer electronics, smart devices, connectivity solutions and technology accessories for overseas customers.',
          'Our business model provides a single commercial point of contact for customers seeking product choice, competitive procurement options and customized solutions. From product selection and specification alignment to branding, production coordination and international delivery, our objective is to simplify the sourcing process.',
        ],
        image: '/catalogue/14-factory-01-electronics-manufacturing.webp',
        tone: 'light',
      },
      {
        blockType: 'featureGrid',
        columns: '2',
        tone: 'grey',
        items: [
          {
            icon: 'target',
            title: 'Our mission',
            text: 'To make reliable, innovative and competitively priced technology accessible to businesses worldwide.',
          },
          {
            icon: 'eye',
            title: 'Our vision',
            text: 'To become a preferred international sourcing and distribution partner for electronics, telecommunications and intelligent technology solutions.',
          },
        ],
      },
      {
        blockType: 'comparison',
        eyebrow: 'Why choose us?',
        heading: 'A flexible sourcing model built around your requirements',
        leftHeader: 'Our approach',
        rightHeader: 'Customer advantage',
        tone: 'light',
        rows: [
          { icon: 'network', left: 'Independent factory network', right: 'Flexibility to evaluate different manufacturers and products.' },
          { icon: 'layers', left: 'Multiple sourcing options', right: 'Competitive pricing opportunities and wider selection.' },
          { icon: 'branding', left: 'Private-label coordination', right: 'Products and packaging tailored to customer needs.' },
          { icon: 'contact', left: 'Single point of contact', right: 'Simplified communication and order coordination.' },
          { icon: 'quality', left: 'Quality and logistics coordination', right: 'Requirements, inspection and shipping aligned with each order.' },
        ],
      },
      whoWeServe,
      closingCta,
    ],
  },
  {
    title: 'Products',
    slug: 'products',
    meta: {
      description:
        'Explore a broad range of technology products and sourcing options for B2B and private-label requirements.',
    },
    layout: [
      {
        blockType: 'hero',
        variant: 'page',
        eyebrow: 'Product catalogue',
        heading: 'Technology products for B2B and private label',
        lead: 'Explore a broad range of technology products and sourcing options for B2B and private-label requirements. Contact us for available models, specifications, pricing and order quantities.',
        links: [quote],
        visual: 'none',
      },
    ],
  },
  {
    title: 'OEM & ODM',
    slug: 'oem-odm',
    meta: {
      description:
        'Private-label and customized products coordinated with independent manufacturing partners: logos, packaging, specifications and bulk orders.',
    },
    layout: [
      {
        blockType: 'hero',
        variant: 'page',
        eyebrow: 'OEM & ODM',
        heading: 'Your Brand. Our Sourcing Network.',
        lead: 'We coordinate private-label and customized products with independent manufacturing partners. Whether launching a branded mobile Wi-Fi device, smartphone, broadband router or accessory, we help align available factory options with your commercial and technical requirements.',
        links: [{ label: 'Discuss Your Private-Label Project', href: '/contact?product=Private-label%20project#enquiry', variant: 'primary' }],
        image: '/catalogue/14-factory-04-oem-branding-and-packaging.webp',
      },
      {
        blockType: 'checklist',
        eyebrow: 'Customization',
        heading: 'Customization options',
        icon: 'branding',
        tone: 'light',
        items: [
          { icon: 'branding', text: 'Device logo printing, colours and product configuration.' },
          { icon: 'package', text: 'Customized retail cartons, labels, manuals and accessories.' },
          { icon: 'layers', text: 'Customer-specific specifications and firmware options, where supported by the factory.' },
          { icon: 'sample', text: 'Sample approval, bulk order coordination and packaging verification.' },
        ],
        note: 'All customization, minimum quantities, lead times and technical limitations are agreed with the selected manufacturing partner before order confirmation.',
        links: [{ label: 'Discuss Your Private-Label Project', href: '/contact?product=Private-label%20project#enquiry', variant: 'primary' }],
      },
      {
        blockType: 'process',
        eyebrow: 'How it works',
        heading: 'Our sourcing and supply process',
        tone: 'grey',
        steps: [
          { title: 'Capture customer requirements' },
          { title: 'Select independent factories' },
          { title: 'Coordinate samples and evaluation' },
          { title: 'Confirm the specification, quotation and branding' },
          { title: 'Coordinate production and agreed quality checks' },
          { title: 'Arrange international delivery' },
          { title: 'Coordinate after-sales support with the supplier' },
        ],
      },
      closingCta,
    ],
  },
  {
    title: 'Quality Assurance',
    slug: 'quality-assurance',
    meta: {
      description:
        'Supplier selection, sample review, agreed inspections and pre-shipment checks coordinated with independent manufacturing partners.',
    },
    layout: [
      {
        blockType: 'hero',
        variant: 'page',
        eyebrow: 'Quality assurance',
        heading: 'Quality Starts with the Right Manufacturing Partner.',
        lead: 'Our sourcing approach focuses on product suitability, manufacturing capabilities and customer-specific quality requirements. We work with independent suppliers to coordinate agreed checks before products are shipped.',
        links: [quote],
        image: '/catalogue/14-factory-03-quality-control-testing.webp',
      },
      {
        blockType: 'checklist',
        eyebrow: 'Services',
        heading: 'Quality coordination services',
        icon: 'quality',
        tone: 'light',
        items: [
          { icon: 'factory', text: 'Supplier selection and available factory documentation.' },
          { icon: 'sample', text: 'Product samples and technical specification review.' },
          { icon: 'check', text: 'Agreed factory inspections and pre-shipment product checks.' },
          { icon: 'package', text: 'Packaging verification and applicable certification documentation.' },
          { icon: 'support', text: 'Warranty and replacement arrangements agreed for each order.' },
        ],
        note: 'Certification information is provided for particular products and manufacturers where available and applicable. Tests, inspections and warranty terms must be confirmed for each project.',
      },
      closingCta,
    ],
  },
  {
    title: 'Global Supply',
    slug: 'global-supply',
    meta: {
      description:
        'Air and sea freight, courier services, FOB/CIF/DDP terms and export documentation coordinated through a single commercial point of contact.',
    },
    layout: [
      {
        blockType: 'hero',
        variant: 'page',
        eyebrow: 'Global supply',
        heading: 'From China to Your Market',
        lead: 'We aim to simplify international procurement by coordinating sourcing, manufacturing, customization and shipping arrangements through a single commercial point of contact.',
        links: [quote],
        globe: {
          title: 'Globe showing supply routes from Suzhou, China to Africa, the Middle East, Asia-Pacific, Europe and Latin America.',
          origin: { label: 'Suzhou, China', lon: 120.6, lat: 31.3 },
          destinations: [
            { label: 'Africa', lon: 3.4, lat: 6.5 },
            { label: 'Middle East', lon: 55.3, lat: 25.2 },
            { label: 'Asia-Pacific', lon: 151.2, lat: -33.9 },
            { label: 'Europe', lon: 8.7, lat: 50.1 },
            { label: 'Latin America', lon: -99.1, lat: 19.4 },
          ],
        },
      },
      {
        blockType: 'featureGrid',
        eyebrow: 'Logistics',
        heading: 'Delivery options',
        columns: '4',
        tone: 'light',
        items: [
          { icon: 'air', title: 'Air & sea freight', text: 'Air freight for time-sensitive shipments; sea freight for bulk orders.' },
          { icon: 'courier', title: 'International courier', text: 'Courier services for samples and consolidated shipments where practical.' },
          { icon: 'terms', title: 'Delivery terms', text: 'FOB, CIF and DDP delivery terms, subject to the applicable commercial agreement.' },
          { icon: 'customs', title: 'Export documentation', text: 'Export documentation and customs clearance coordination as agreed.' },
        ],
      },
      {
        blockType: 'split',
        eyebrow: 'Consolidation & dispatch',
        heading: 'Coordinated from factory to shipment',
        paragraphs: [
          'We bring goods from independent manufacturing partners into a single shipment plan, consolidating orders where practical, so customers sourcing several product types work with one commercial point of contact.',
          'Packaging, labels and export documentation are aligned with the agreed order before dispatch, and the delivery term (FOB, CIF or DDP) is confirmed for each shipment.',
        ],
        image: '/catalogue/14-factory-05-warehousing.webp',
        imagePosition: 'start',
        tone: 'grey',
      },
      {
        blockType: 'tagList',
        eyebrow: 'Target regions',
        heading: 'Markets we aim to serve',
        intro: 'We seek to support customers across the following regions.',
        tone: 'dark',
        tags: [
          { icon: 'globe', label: 'Africa' },
          { icon: 'globe', label: 'Middle East' },
          { icon: 'globe', label: 'Asia-Pacific' },
          { icon: 'globe', label: 'Europe' },
          { icon: 'globe', label: 'Latin America' },
        ],
      },
      closingCta,
    ],
  },
  {
    title: 'Corporate Credentials',
    slug: 'corporate-credentials',
    meta: {
      description:
        'Request the corporate, product and supplier documentation relevant to your sourcing requirements.',
    },
    layout: [
      {
        blockType: 'hero',
        variant: 'page',
        eyebrow: 'Corporate credentials',
        heading: 'Transparent Sourcing. Informed Decisions.',
        lead: 'We welcome customers to request the corporate, product and supplier documentation relevant to their sourcing requirements. Documentation and references are provided where available and authorized.',
        links: [{ label: 'Request Documentation', href: '/contact?product=Documentation%20request#enquiry', variant: 'primary' }],
        visual: 'documents',
      },
      {
        blockType: 'featureGrid',
        eyebrow: 'Available on request',
        heading: 'Documentation you can request',
        columns: '3',
        tone: 'light',
        items: [
          { icon: 'documents', title: 'Corporate documentation', text: 'Company registration and corporate details, provided where available and authorized.' },
          { icon: 'layers', title: 'Product documentation', text: 'Technical documentation and applicable certifications for specific products, where available.' },
          { icon: 'factory', title: 'Supplier documentation', text: 'Information about independent manufacturing partners, shared where authorized.' },
        ],
      },
      {
        blockType: 'credentials',
        eyebrow: 'Published documents',
        heading: 'Verified documentation',
      },
      closingCta,
    ],
  },
  {
    title: 'Contact Us',
    slug: 'contact',
    meta: {
      description:
        'Request a quotation for electronics, telecom devices, smart technology and private-label products sourced from China.',
    },
    layout: [
      {
        blockType: 'hero',
        variant: 'page',
        eyebrow: 'Contact us',
        heading: 'Let’s Build Your Next Technology Solution.',
        lead: 'Whether sourcing new technology, launching your own branded devices or looking for a long-term supply partner in China, we welcome your enquiry.',
        visual: 'none',
      },
      {
        blockType: 'contactDetails',
        eyebrow: 'Get in touch',
        heading: 'Talk to our team',
        intro: 'Reach us directly, or send a quotation request using the form below.',
      },
      {
        blockType: 'enquiryForm',
        eyebrow: 'Request a quotation',
        heading: 'Tell us about your requirement',
        intro:
          'Tell us what you need, your target market and your order requirements. Let us help you identify suitable options.',
        anchor: 'enquiry',
      },
    ],
  },
  {
    title: 'Privacy Notice',
    slug: 'privacy',
    meta: { description: 'How we handle the information you submit through this website.' },
    layout: [
      {
        blockType: 'hero',
        variant: 'page',
        eyebrow: 'Legal',
        heading: 'Privacy Notice',
        lead: 'How we handle the information you submit through this website.',
        visual: 'none',
      },
      {
        blockType: 'richText',
        content: doc(
          h('Who we are'),
          p('This website is operated by Zhongxun Zhiguang (Suzhou) Urban Intelligent Technology Co., Ltd. (“we”, “us”), Suzhou, Jiangsu Province, China.'),
          h('What we collect'),
          p('When you submit an enquiry, we collect the information you enter in the form: company name, country, contact name, email address, phone number (optional), product and quantity requirements, branding and delivery requirements, and any file you choose to attach.'),
          p('We set one cookie to remember your language preference. We do not use advertising or tracking cookies.'),
          h('Why we use it'),
          ul([
            'To respond to your enquiry and prepare quotations.',
            'To identify suitable products and manufacturing partners for your requirements.',
            'To keep a record of our business communication with you.',
          ]),
          p('Where needed to prepare a quotation, we may share the technical and commercial details of your requirement with independent manufacturing partners. We do not sell your personal information.'),
          h('Storage and retention'),
          p('Enquiries are stored in our website system and business mailbox. We keep them for as long as needed to handle your enquiry and any resulting business relationship, and as required by applicable law.'),
          h('International transfers'),
          p('Because we serve customers outside China, your information may be processed in countries other than your own. We take reasonable steps to protect it in line with applicable data protection laws.'),
          h('Your rights'),
          p('Depending on where you are located, you may have the right to access, correct or delete your personal information, or to object to or restrict its use. To make a request, contact us using the details on our Contact page.'),
        ),
      },
    ],
  },
]

export const pagesEn: Record<string, PageContent> = Object.fromEntries(pageList.map(({ slug, ...page }) => [slug, page]))
