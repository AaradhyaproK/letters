export const BASE_PRICE = 49;
export const WEDDING_BASE_PRICE = 199;
export const FREE_PHOTOS_LIMIT = 5;
export const EXTRA_PHOTOS_PACK_SIZE = 5;
export const EXTRA_PHOTOS_PACK_FEE = 10;
export const CUSTOM_LINK_FEE = 10;
export const PASSWORD_LOCK_FEE = 10;

export function calculateOrderPricing({
  template,
  hasCustomSlug,
  hasPassword,
  photoCount = 0,
}: {
  template?: string;
  hasCustomSlug: boolean;
  hasPassword: boolean;
  photoCount?: number;
}) {
  const basePrice = template === "wedding" ? WEDDING_BASE_PRICE : BASE_PRICE;
  const customSlugFee = hasCustomSlug ? CUSTOM_LINK_FEE : 0;
  const passwordFee = hasPassword ? PASSWORD_LOCK_FEE : 0;
  const extraPhotosCount = Math.max(0, photoCount - FREE_PHOTOS_LIMIT);
  const extraPhotoPacks =
    extraPhotosCount > 0
      ? Math.ceil(extraPhotosCount / EXTRA_PHOTOS_PACK_SIZE)
      : 0;
  const extraPhotosFee = extraPhotoPacks * EXTRA_PHOTOS_PACK_FEE;
  const total = basePrice + customSlugFee + passwordFee + extraPhotosFee;

  return {
    basePrice,
    customSlugFee,
    passwordFee,
    extraPhotosCount,
    extraPhotoPacks,
    extraPhotosFee,
    total,
  };
}
