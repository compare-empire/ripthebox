// The daily pack's link picture: three sealed packs (lib/link-picture.tsx). Drawn at the daily build.
import { dailyPicture, PICTURE } from "@/lib/link-picture";

export const alt = "Three sealed booster packs on Rip the Box: pick one, free, every day";
export const size = PICTURE;
export const contentType = "image/jpeg";

export default function Image() {
  return dailyPicture();
}
