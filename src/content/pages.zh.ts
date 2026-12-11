/**
 * Chinese (Simplified) page content — same structure as pages.en.ts. Draft translation, to be reviewed by the
 * company before launch. Any page missing here falls back to English.
 *
 * TODO(company): the registered Chinese company name is not known yet, so the legal name appears in English
 * (search for LEGAL_NAME below). Replace it with the exact name on the business licence.
 */
import { doc, h, p, ul } from './rich'
import type { Block, PageContent } from './types'

/** Registered company name. Replace with the Chinese name on the business licence (营业执照). */
const LEGAL_NAME = 'Zhongxun Zhiguang (Suzhou) Urban Intelligent Technology Co., Ltd.'

const enquiry = (subject: string) => `/contact?product=${encodeURIComponent(subject)}#enquiry`

const quote = { label: '询价', href: '/contact#enquiry', variant: 'primary' as const }

const whoWeServe: Block = {
  blockType: 'tagList',
  eyebrow: '服务对象',
  heading: '专为 B2B 买家打造',
  tone: 'grey',
  tags: [
    { icon: 'antenna', label: '电信运营商', image: '/telecom.jpeg' },
    { icon: 'package', label: '分销商与批发商', image: '/wholesale.webp' },
    { icon: 'pos', label: '零售连锁', image: '/retail.webp' },
    { icon: 'users', label: '企业采购团队', image: '/procurement.webp' },
    { icon: 'gps', label: '车队与物流企业', image: '/logistics.webp' },
    { icon: 'iot', label: '智能科技集成商', image: '/smart-technology.webp' },
  ],
}

const closingCta: Block = {
  blockType: 'cta',
  heading: '携手打造您的下一个科技解决方案。',
  text: '告诉我们您的产品需求、目标市场和订单要求，我们将协助您找到合适的方案。',
  links: [quote],
}

const pageList: (PageContent & { slug: string })[] = [
  {
    title: '首页',
    slug: 'home',
    meta: {
      title: 'ZX Global Technology | 中国科技产品采购与供应',
      description: '您在中国的电子产品、通信设备、智能科技及定制化产品采购与供应合作伙伴。',
    },
    layout: [
      {
        blockType: 'hero',
        variant: 'home',
        eyebrow: '科技产品采购与供应',
        heading: '连接中国科技，赋能全球市场。',
        lead: '您的电子产品、通信设备、智能科技及定制化产品解决方案的采购与供应合作伙伴。',
        body: '以更高效的方式从中国采购。我们为国际企业对接独立制造合作伙伴，协助客户选择合适的产品、协调品牌定制并安排国际交付。',
        links: [
          { label: '浏览产品', href: '/products', variant: 'primary' },
          { label: '询价', href: '/contact#enquiry', variant: 'secondary' },
        ],
        image: '/gadgets.webp',
      },
      {
        blockType: 'categoryGrid',
        eyebrow: '产品类别',
        heading: '精选产品类别',
        intro:
          '涵盖随身 Wi-Fi 与 MiFi、智能手机与平板电脑、网络设备、GPS 与资产追踪、线缆、充电方案、智能穿戴、物联网、音频及商用科技产品。',
        limit: 8,
        links: [{ label: '浏览全部产品', href: '/products', variant: 'secondary' }],
      },
      {
        blockType: 'featureGrid',
        eyebrow: '合作方式',
        heading: '从采购到交付，一站式合作伙伴',
        columns: '4',
        tone: 'light',
        items: [
          {
            icon: 'sourcing',
            image: '/catalogue/14-factory-02-product-assembly.webp',
            title: '工厂采购',
            text: '对接多家独立制造合作伙伴，提供多种采购选择。',
          },
          {
            icon: 'quality',
            image: '/catalogue/14-factory-03-quality-control-testing.webp',
            title: '质量协调',
            text: '确保产品符合约定规格，并安排相应的检验要求。',
          },
          {
            icon: 'branding',
            image: '/catalogue/14-factory-04-oem-branding-and-packaging.webp',
            title: '品牌定制',
            text: '通过制造合作伙伴打造客户自有品牌的产品与包装。',
          },
          {
            icon: 'shipping',
            image: '/catalogue/14-factory-06-international-shipment.webp',
            title: '国际供应',
            text: '为海外客户协调出口及运输安排。',
          },
        ],
      },
      whoWeServe,
      {
        blockType: 'banner',
        eyebrow: '自有品牌 · OEM & ODM',
        heading: '您的品牌，我们的采购网络。',
        text: '通过独立工厂协调产品选型、定制、包装与生产，助您将下一款品牌设备推向市场。',
        links: [{ label: '了解 OEM & ODM 方案', href: '/oem-odm', variant: 'primary' }],
        image: '/oemodm.webp',
        tone: 'dark',
      },
      closingCta,
    ],
  },
  {
    title: '关于我们',
    slug: 'about',
    meta: {
      description: '一家国际贸易与科技供应公司，连接全球客户与中国电子制造生态体系。',
    },
    layout: [
      {
        blockType: 'hero',
        variant: 'page',
        eyebrow: '关于我们',
        heading: '您在中国的科技产品采购伙伴',
        lead: `${LEGAL_NAME}是一家国际贸易与科技供应公司，致力于连接全球客户与中国电子制造生态体系。`,
        links: [quote],
        image: '/suzhou.webp',
      },
      {
        blockType: 'split',
        eyebrow: '我们的业务模式',
        heading: '统一的商务对接窗口',
        paragraphs: [
          '我们与独立制造商合作，为海外客户采购并供应通信产品、消费电子、智能设备、连接解决方案及科技配件。',
          '我们的业务模式为客户提供统一的商务对接窗口，满足其对产品选择、有竞争力的采购方案及定制化解决方案的需求。从产品选型、规格确认，到品牌定制、生产协调和国际交付，我们的目标是让采购流程更简单。',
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
            title: '我们的使命',
            text: '让全球企业都能获得可靠、创新且价格具有竞争力的科技产品。',
          },
          {
            icon: 'eye',
            title: '我们的愿景',
            text: '成为电子产品、通信及智能科技解决方案领域首选的国际采购与分销合作伙伴。',
          },
        ],
      },
      {
        blockType: 'comparison',
        eyebrow: '为什么选择我们？',
        heading: '围绕您的需求打造的灵活采购模式',
        leftHeader: '我们的做法',
        rightHeader: '客户优势',
        tone: 'light',
        rows: [
          { icon: 'network', left: '独立工厂网络', right: '可灵活评估不同的制造商和产品。' },
          { icon: 'layers', left: '多种采购选择', right: '更具竞争力的价格机会和更丰富的选择。' },
          { icon: 'branding', left: '自有品牌协调', right: '产品与包装按客户需求定制。' },
          { icon: 'contact', left: '统一对接窗口', right: '沟通与订单协调更简单。' },
          {
            icon: 'quality',
            left: '质量与物流协调',
            right: '需求、检验和运输与每笔订单保持一致。',
          },
        ],
      },
      whoWeServe,
      closingCta,
    ],
  },
  {
    title: '产品',
    slug: 'products',
    meta: {
      description: '丰富的科技产品及采购方案，满足 B2B 及自有品牌需求。',
    },
    layout: [
      {
        blockType: 'hero',
        variant: 'page',
        eyebrow: '产品目录',
        heading: '面向 B2B 与自有品牌的科技产品',
        lead: '浏览丰富的科技产品及采购方案，满足 B2B 及自有品牌需求。如需了解可供型号、规格、价格及起订量，请联系我们。',
        links: [quote],
        visual: 'none',
      },
    ],
  },
  {
    title: 'OEM & ODM',
    slug: 'oem-odm',
    meta: {
      description: '与独立制造合作伙伴协调自有品牌及定制化产品：Logo、包装、规格及批量订单。',
    },
    layout: [
      {
        blockType: 'hero',
        variant: 'page',
        eyebrow: 'OEM & ODM',
        heading: '您的品牌，我们的采购网络。',
        lead: '我们与独立制造合作伙伴协调自有品牌及定制化产品。无论您计划推出品牌随身 Wi-Fi、智能手机、宽带路由器还是配件，我们都将协助您把可选的工厂方案与您的商务和技术需求相匹配。',
        links: [
          { label: '洽谈您的自有品牌项目', href: enquiry('自有品牌项目'), variant: 'primary' },
        ],
        image: '/catalogue/14-factory-04-oem-branding-and-packaging.webp',
      },
      {
        blockType: 'checklist',
        eyebrow: '定制服务',
        heading: '定制选项',
        icon: 'branding',
        tone: 'light',
        items: [
          { icon: 'branding', text: '设备 Logo 印刷、颜色及产品配置。' },
          { icon: 'package', text: '定制零售彩盒、标签、说明书及配件。' },
          { icon: 'layers', text: '在工厂支持的情况下，提供客户专属规格及固件选项。' },
          { icon: 'sample', text: '样品确认、批量订单协调及包装核验。' },
        ],
        note: '所有定制内容、最小起订量、交货期及技术限制，均在订单确认前与所选制造合作伙伴约定。',
        links: [
          { label: '洽谈您的自有品牌项目', href: enquiry('自有品牌项目'), variant: 'primary' },
        ],
      },
      {
        blockType: 'process',
        eyebrow: '合作流程',
        heading: '我们的采购与供应流程',
        tone: 'grey',
        steps: [
          { title: '收集客户需求' },
          { title: '甄选独立工厂' },
          { title: '协调样品与评估' },
          { title: '确认规格、报价及品牌定制' },
          { title: '协调生产及约定的质量检验' },
          { title: '安排国际交付' },
          { title: '与供应商协调售后支持' },
        ],
      },
      closingCta,
    ],
  },
  {
    title: '质量保障',
    slug: 'quality-assurance',
    meta: {
      description: '与独立制造合作伙伴协调供应商甄选、样品评审、约定检验及出货前检查。',
    },
    layout: [
      {
        blockType: 'hero',
        variant: 'page',
        eyebrow: '质量保障',
        heading: '优质产品，始于合适的制造伙伴。',
        lead: '我们的采购方式注重产品适用性、制造能力以及客户的特定质量要求。我们与独立供应商合作，在产品出货前协调落实约定的检验。',
        links: [quote],
        image: '/catalogue/14-factory-03-quality-control-testing.webp',
      },
      {
        blockType: 'checklist',
        eyebrow: '服务内容',
        heading: '质量协调服务',
        icon: 'quality',
        tone: 'light',
        items: [
          { icon: 'factory', text: '供应商甄选及可提供的工厂资料。' },
          { icon: 'sample', text: '产品样品及技术规格评审。' },
          { icon: 'check', text: '约定的工厂检验及出货前产品检查。' },
          { icon: 'package', text: '包装核验及适用的认证资料。' },
          { icon: 'support', text: '针对每笔订单约定的保修与更换安排。' },
        ],
        note: '认证信息仅在可提供且适用时，针对特定产品和制造商提供。测试、检验及保修条款须针对每个项目单独确认。',
      },
      closingCta,
    ],
  },
  {
    title: '全球供应',
    slug: 'global-supply',
    meta: {
      description:
        '通过统一的商务对接窗口，协调空运、海运、国际快递、FOB/CIF/DDP 贸易条款及出口单证。',
    },
    layout: [
      {
        blockType: 'hero',
        variant: 'page',
        eyebrow: '全球供应',
        heading: '从中国到您的市场',
        lead: '我们通过统一的商务对接窗口协调采购、生产、定制及运输安排，致力于简化国际采购流程。',
        links: [quote],
        globe: {
          title: '地球示意图：从中国苏州通往非洲、中东、亚太、欧洲及拉丁美洲的供应路线。',
          origin: { label: '中国苏州', lon: 120.6, lat: 31.3 },
          destinations: [
            { label: '非洲', lon: 3.4, lat: 6.5 },
            { label: '中东', lon: 55.3, lat: 25.2 },
            { label: '亚太', lon: 151.2, lat: -33.9 },
            { label: '欧洲', lon: 8.7, lat: 50.1 },
            { label: '拉丁美洲', lon: -99.1, lat: 19.4 },
          ],
        },
      },
      {
        blockType: 'featureGrid',
        eyebrow: '物流',
        heading: '交付方式',
        columns: '4',
        tone: 'light',
        items: [
          {
            icon: 'air',
            title: '空运与海运',
            text: '时效要求高的货物采用空运，批量订单采用海运。',
          },
          { icon: 'courier', title: '国际快递', text: '在可行时，以快递方式寄送样品及拼合货物。' },
          {
            icon: 'terms',
            title: '贸易条款',
            text: '支持 FOB、CIF 及 DDP 等贸易条款，以适用的商务协议为准。',
          },
          { icon: 'customs', title: '出口单证', text: '按约定协调出口单证及清关事宜。' },
        ],
      },
      {
        blockType: 'split',
        eyebrow: '集货与发运',
        heading: '从工厂到发运，全程协调',
        paragraphs: [
          '我们将来自各独立制造合作伙伴的货物纳入统一的发运计划，在可行时合并订单，让采购多类产品的客户只需对接一个商务窗口。',
          '发货前，包装、标签及出口单证将与约定订单逐一核对，每批货物的交付条款（FOB、CIF 或 DDP）均会事先确认。',
        ],
        image: '/catalogue/14-factory-05-warehousing.webp',
        imagePosition: 'start',
        tone: 'grey',
      },
      {
        blockType: 'tagList',
        eyebrow: '目标区域',
        heading: '我们致力服务的市场',
        intro: '我们致力于为以下区域的客户提供支持。',
        tone: 'dark',
        tags: [
          { icon: 'globe', label: '非洲' },
          { icon: 'globe', label: '中东' },
          { icon: 'globe', label: '亚太' },
          { icon: 'globe', label: '欧洲' },
          { icon: 'globe', label: '拉丁美洲' },
        ],
      },
      closingCta,
    ],
  },
  {
    title: '企业资质',
    slug: 'corporate-credentials',
    meta: {
      description: '索取与您采购需求相关的企业、产品及供应商资料。',
    },
    layout: [
      {
        blockType: 'hero',
        variant: 'page',
        eyebrow: '企业资质',
        heading: '透明采购，明智决策。',
        lead: '欢迎客户索取与其采购需求相关的企业、产品及供应商资料。相关资料与参考信息在可提供且获得授权时提供。',
        links: [{ label: '索取资料', href: enquiry('资料索取'), variant: 'primary' }],
        visual: 'documents',
      },
      {
        blockType: 'featureGrid',
        eyebrow: '可按需提供',
        heading: '可索取的资料',
        columns: '3',
        tone: 'light',
        items: [
          {
            icon: 'documents',
            title: '企业资料',
            text: '公司注册及企业信息，在可提供且获得授权时提供。',
          },
          {
            icon: 'layers',
            title: '产品资料',
            text: '特定产品的技术资料及适用认证，在可提供时提供。',
          },
          {
            icon: 'factory',
            title: '供应商资料',
            text: '独立制造合作伙伴的相关信息，在获得授权时提供。',
          },
        ],
      },
      {
        blockType: 'credentials',
        eyebrow: '已发布文件',
        heading: '已核实资料',
      },
      closingCta,
    ],
  },
  {
    title: '联系我们',
    slug: 'contact',
    meta: {
      description: '就中国采购的电子产品、通信设备、智能科技及自有品牌产品提交询价。',
    },
    layout: [
      {
        blockType: 'hero',
        variant: 'page',
        eyebrow: '联系我们',
        heading: '携手打造您的下一个科技解决方案。',
        lead: '无论您是采购新的科技产品、推出自有品牌设备，还是在中国寻找长期供应合作伙伴，我们都欢迎您的咨询。',
        visual: 'none',
      },
      {
        blockType: 'contactDetails',
        eyebrow: '联系方式',
        heading: '与我们的团队沟通',
        intro: '您可以直接联系我们，或通过下方表单提交询价。',
      },
      {
        blockType: 'enquiryForm',
        eyebrow: '询价',
        heading: '告诉我们您的需求',
        intro: '告诉我们您的产品需求、目标市场和订单要求，我们将协助您找到合适的方案。',
        anchor: 'enquiry',
      },
    ],
  },
  {
    title: '隐私声明',
    slug: 'privacy',
    meta: { description: '我们如何处理您通过本网站提交的信息。' },
    layout: [
      {
        blockType: 'hero',
        variant: 'page',
        eyebrow: '法律信息',
        heading: '隐私声明',
        lead: '我们如何处理您通过本网站提交的信息。',
        visual: 'none',
      },
      {
        blockType: 'richText',
        content: doc(
          h('我们是谁'),
          p(`本网站由${LEGAL_NAME}（“我们”）运营，公司位于中国江苏省苏州市。`),
          h('我们收集的信息'),
          p(
            '当您提交询价时，我们会收集您在表单中填写的信息：公司名称、国家/地区、联系人、电子邮箱、电话（选填）、产品及数量需求、品牌定制及交付要求，以及您选择上传的附件。',
          ),
          p('我们仅设置一个 Cookie 用于记住您的语言偏好，不使用广告或跟踪类 Cookie。'),
          h('我们使用信息的目的'),
          ul([
            '回复您的询价并准备报价。',
            '为您的需求寻找合适的产品和制造合作伙伴。',
            '保存与您的业务往来记录。',
          ]),
          p(
            '如为准备报价所需，我们可能会与独立制造合作伙伴分享您需求中的技术和商务信息。我们不会出售您的个人信息。',
          ),
          h('存储与保留'),
          p(
            '询价信息存储于我们的网站系统及企业邮箱中。我们会在处理您的询价及由此产生的业务关系所需期间内保留这些信息，并遵守适用法律的要求。',
          ),
          h('跨境传输'),
          p(
            '由于我们服务中国以外的客户，您的信息可能会在您所在国家/地区以外的地方处理。我们会依照适用的数据保护法律，采取合理措施保护您的信息。',
          ),
          h('您的权利'),
          p(
            '根据您所在地区的规定，您可能有权访问、更正或删除您的个人信息，或反对、限制对其的使用。如需提出请求，请通过“联系我们”页面上的联系方式与我们联系。',
          ),
        ),
      },
    ],
  },
]

export const pagesZh: Record<string, PageContent> = Object.fromEntries(
  pageList.map(({ slug, ...page }) => [slug, page]),
)
