import fs from "node:fs";
import path from "node:path";
import { MagazineExperience } from "@/components/MagazineExperience";

export default function HomePage() {
  // Use the transparent kiss PNG once the regenerated file lands in public/images.
  const kissPng = fs.existsSync(path.join(process.cwd(), "public", "images", "lipstick-kiss.png"));
  return <MagazineExperience kissPng={kissPng} />;
}
