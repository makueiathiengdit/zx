/**
 * Category pictures stored in /public, keyed by category slug. Used on the home page category tiles.
 * An image uploaded for the category in the admin takes priority; categories without either show their icon.
 */
export const categoryImages: Record<string, string> = {
  'mobile-wifi-mifi': '/zte-mifi.webp',
  'mobile-phones-tablets': '/iphone.webp',
  'networking-broadband': '/router.webp',
  'gps-asset-tracking': '/gps.webp',
  'power-charging': '/powerbank.webp',
  'smart-wearables': '/smartwatch.webp',
  'iot-smart-technology': '/iot.webp',
  'retail-business-technology': '/pos-terminal.webp',
  'cables-connectivity': '/usb-cable.webp',
  'audio-multimedia': '/headphone.webp',
  'computer-accessories': '/keyboard.webp',
  'telecom-accessories': '/telecom.webp',
  'mobile-accessories': '/phoneholder.webp',
}
