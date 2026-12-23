// The link picture of the home page and of every page without its own (lib/link-picture.tsx). Drawn at the daily build.
import { homePicture, PICTURE } from "@/lib/link-picture";

export const alt = "Cards from the newest booster boxes you can open on Rip the Box, each at its real price";
export const size = PICTURE;
export const contentType = "image/jpeg";

export default function Image() {
  return homePicture();
}
