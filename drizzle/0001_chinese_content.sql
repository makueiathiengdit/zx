-- Draft Chinese translations for the seeded categories and site settings (from src/scripts/seed-data.ts).
-- Filled in only where there is no Chinese text yet and the English text is still the seeded one,
-- so anything edited in the admin is left alone. New installs get the same text from `pnpm seed`.
UPDATE "categories" SET "zh" = '{"title":"随身 Wi-Fi 与 MiFi","summary":"4G/5G 热点、随身 Wi-Fi、便携路由器及 USB 上网卡。","intro":"面向运营商、MVNO、旅行流量服务商及零售渠道的便携联网设备，并可通过我们的制造合作伙伴提供客户自有品牌方案。","productTypes":["4G/5G 热点","随身 Wi-Fi","便携路由器","USB 上网卡"]}'::jsonb WHERE "slug" = 'mobile-wifi-mifi' AND "zh" = '{}'::jsonb AND "title" = 'Mobile Wi-Fi & MiFi';
--> statement-breakpoint
UPDATE "categories" SET "zh" = '{"title":"手机与平板电脑","summary":"安卓智能手机、功能机、平板电脑及三防手持终端。","intro":"面向分销、零售及企业应用采购的智能手机、功能机、平板电脑及三防手持设备。","productTypes":["安卓智能手机","功能机","平板电脑","三防手持终端"]}'::jsonb WHERE "slug" = 'mobile-phones-tablets' AND "zh" = '{}'::jsonb AND "title" = 'Mobile Phones & Tablets';
--> statement-breakpoint
UPDATE "categories" SET "zh" = '{"title":"网络与宽带","summary":"4G/5G CPE、Wi-Fi 路由器、无线接入点、交换机及 Mesh 组网。","intro":"面向运营商、互联网服务商及系统集成商的固定无线接入及家用、商用网络设备。","productTypes":["4G/5G CPE","Wi-Fi 路由器","无线接入点","交换机","中继器","Mesh 组网"]}'::jsonb WHERE "slug" = 'networking-broadband' AND "zh" = '{}'::jsonb AND "title" = 'Networking & Broadband';
--> statement-breakpoint
UPDATE "categories" SET "zh" = '{"title":"GPS 与资产追踪","summary":"车载远程信息终端、车队追踪及经授权的资产监控设备。","intro":"面向车队运营商、物流企业及经授权资产监控应用的远程信息与追踪设备。","productTypes":["车载远程信息终端","车队追踪","经授权的资产监控设备"]}'::jsonb WHERE "slug" = 'gps-asset-tracking' AND "zh" = '{}'::jsonb AND "title" = 'GPS & Asset Tracking';
--> statement-breakpoint
UPDATE "categories" SET "zh" = '{"title":"线缆与连接","summary":"USB-A/USB-C、HDMI、网线、光纤、同轴线及工业线缆。","intro":"满足消费、通信及工业需求的线缆与连接器。","productTypes":["USB-A / USB-C","HDMI","网线","光纤","同轴线","工业线缆","连接器"]}'::jsonb WHERE "slug" = 'cables-connectivity' AND "zh" = '{}'::jsonb AND "title" = 'Cables & Connectivity';
--> statement-breakpoint
UPDATE "categories" SET "zh" = '{"title":"电源与充电","summary":"充电宝、快充充电器、电源适配器、无线充电及户外电源。","intro":"面向零售、运营商及企业渠道的充电与便携电源产品。","productTypes":["充电宝","快充充电器","旅行及墙插适配器","无线充电","便携式户外电源"]}'::jsonb WHERE "slug" = 'power-charging' AND "zh" = '{}'::jsonb AND "title" = 'Power & Charging';
--> statement-breakpoint
UPDATE "categories" SET "zh" = '{"title":"音频与多媒体","summary":"耳机、头戴式耳机、通话耳麦、蓝牙音箱及多媒体配件。","intro":"面向零售及促销项目的个人音频与多媒体配件。","productTypes":["入耳式耳机","头戴式耳机","通话耳麦","蓝牙音箱","多媒体配件"]}'::jsonb WHERE "slug" = 'audio-multimedia' AND "zh" = '{}'::jsonb AND "title" = 'Audio & Multimedia';
--> statement-breakpoint
UPDATE "categories" SET "zh" = '{"title":"智能穿戴","summary":"智能手表、运动手环及智能穿戴设备。","intro":"智能手表、运动手环及其他智能穿戴设备。","productTypes":["智能手表","运动手环","智能穿戴设备"]}'::jsonb WHERE "slug" = 'smart-wearables' AND "zh" = '{}'::jsonb AND "title" = 'Smart Wearables';
--> statement-breakpoint
UPDATE "categories" SET "zh" = '{"title":"物联网与智能科技","summary":"物联网网关、环境传感器、智能插座及智能家居设备。","intro":"面向集成商、运营商及零售渠道的联网设备与智能家居产品。","productTypes":["物联网网关","环境传感器","智能插座","智能家居设备","自动化配件"]}'::jsonb WHERE "slug" = 'iot-smart-technology' AND "zh" = '{}'::jsonb AND "title" = 'IoT & Smart Technology';
--> statement-breakpoint
UPDATE "categories" SET "zh" = '{"title":"手机配件","summary":"手机壳、屏幕保护膜、支架、手机座、转接头及 USB 扩展坞。","intro":"面向零售及运营商配件产品线的日常手机配件。","productTypes":["手机壳","屏幕保护膜","车载及其他支架","手机座","转接头","USB 扩展坞"]}'::jsonb WHERE "slug" = 'mobile-accessories' AND "zh" = '{}'::jsonb AND "title" = 'Mobile Accessories';
--> statement-breakpoint
UPDATE "categories" SET "zh" = '{"title":"零售与商用科技","summary":"POS 终端、条码扫描器、热敏打印机及手持数据终端。","intro":"面向零售、物流及企业运营的收银与数据采集硬件。","productTypes":["POS 终端","条码扫描器","热敏打印机","手持数据终端"]}'::jsonb WHERE "slug" = 'retail-business-technology' AND "zh" = '{}'::jsonb AND "title" = 'Retail & Business Technology';
--> statement-breakpoint
UPDATE "categories" SET "zh" = '{"title":"电脑配件","summary":"键盘、鼠标、摄像头、固态硬盘、扩展坞及存储设备。","intro":"面向零售、企业及教育采购的电脑外设与存储产品。","productTypes":["键盘","鼠标","摄像头","固态硬盘","扩展坞","存储设备","外设"]}'::jsonb WHERE "slug" = 'computer-accessories' AND "zh" = '{}'::jsonb AND "title" = 'Computer Accessories';
--> statement-breakpoint
UPDATE "categories" SET "zh" = '{"title":"通信配件","summary":"天线、射频连接器、测试配件及工业机箱。","intro":"支持通信网络部署与维护的配件。","productTypes":["天线","射频连接器","通信测试配件","SIM 卡相关配件","工业机箱"]}'::jsonb WHERE "slug" = 'telecom-accessories' AND "zh" = '{}'::jsonb AND "title" = 'Telecom Accessories';
--> statement-breakpoint
UPDATE "settings" SET "data" = jsonb_set("data", '{zh}', coalesce("data"->'zh', '{}'::jsonb) || jsonb_build_object('tagline', '连接中国科技，赋能全球市场。')) WHERE "id" = 1 AND coalesce("data"->'zh'->>'tagline', '') = '' AND "data"->>'tagline' = 'Connecting China’s Technology. Empowering Global Markets.';
--> statement-breakpoint
UPDATE "settings" SET "data" = jsonb_set("data", '{zh}', coalesce("data"->'zh', '{}'::jsonb) || jsonb_build_object('footerAbout', '一家国际贸易与科技供应公司，通过独立制造合作伙伴，连接全球客户与中国电子制造生态体系。')) WHERE "id" = 1 AND coalesce("data"->'zh'->>'footerAbout', '') = '' AND "data"->>'footerAbout' = 'An international trading and technology supply company connecting global customers with China’s electronics manufacturing ecosystem through independent manufacturing partners.';
--> statement-breakpoint
UPDATE "settings" SET "data" = jsonb_set("data", '{zh}', coalesce("data"->'zh', '{}'::jsonb) || jsonb_build_object('city', '中国江苏省苏州市')) WHERE "id" = 1 AND coalesce("data"->'zh'->>'city', '') = '' AND "data"->>'city' = 'Suzhou, Jiangsu Province, China';
