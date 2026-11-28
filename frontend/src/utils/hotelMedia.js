/**
 * Curated local architectural hospitality assets served from /public/images/.
 * Local static paths eliminate broken external hotlinks and guarantee visual consistency.
 */

export const HERO_IMAGE = '/images/hero-sanctuary.jpg';

export const HOTEL_IMAGES = [
  '/images/hotel-exterior-1.jpg',
  '/images/hotel-lobby-2.jpg',
  '/images/hotel-terrace-3.jpg',
];

export const ROOM_IMAGES = {
  suite: '/images/room-suite.jpg',
  deluxe: '/images/room-deluxe.jpg',
  double: '/images/room-deluxe.jpg',
  single: '/images/room-single.jpg',
  standard: '/images/room-single.jpg',
};

export function getHotelImage(hotel, index = 0) {
  const numericId = Number(hotel?.id);
  const idx = Number.isFinite(numericId) && numericId > 0
    ? (numericId - 1) % HOTEL_IMAGES.length
    : index % HOTEL_IMAGES.length;
  return HOTEL_IMAGES[idx];
}

export function getHotelGallery(hotel) {
  const primary = getHotelImage(hotel);
  const others = HOTEL_IMAGES.filter((img) => img !== primary);
  return [primary, ...others, '/images/room-suite.jpg'];
}

export function getRoomImage(room, index = 0) {
  const type = String(room?.type || '').toLowerCase();
  if (type.includes('suite') || type.includes('penthouse') || type.includes('presidential')) {
    return ROOM_IMAGES.suite;
  }
  if (type.includes('deluxe') || type.includes('double') || type.includes('queen') || type.includes('king')) {
    return ROOM_IMAGES.deluxe;
  }
  if (type.includes('single') || type.includes('studio') || type.includes('standard')) {
    return ROOM_IMAGES.single;
  }
  const fallbackPool = [ROOM_IMAGES.suite, ROOM_IMAGES.deluxe, ROOM_IMAGES.single];
  return fallbackPool[index % fallbackPool.length];
}
