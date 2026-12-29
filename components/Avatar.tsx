import Image from "next/image";

/** Sample portraits for the fictional teammates in the demo data. */
const PHOTOS: Record<string, string> = {
  "Ananya Rao": "/people/ananya-rao.jpg",
  "Meera Nair": "/people/meera-nair.jpg",
  "Rohan Verma": "/people/rohan-verma.jpg",
  "Vikram Shetty": "/people/vikram-shetty.jpg",
  "Elena Novak": "/people/elena-novak.jpg",
};

/** Falls back to the product's own initial avatar when someone has no photo. */
export function Avatar({ name, size = 28 }: { name: string; size?: number }) {
  const photo = PHOTOS[name];
  if (photo) {
    return (
      <Image src={photo} alt={name} title={name} width={size} height={size} unoptimized
        style={{ width: size, height: size }} className="shrink-0 rounded-full object-cover" />
    );
  }
  return (
    <span title={name} style={{ width: size, height: size }}
      className="flex shrink-0 select-none items-center justify-center rounded-full bg-[#5CE1E6] text-xs font-medium text-white">
      {name.charAt(0)}
    </span>
  );
}
