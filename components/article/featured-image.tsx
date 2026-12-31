import Image from "next/image";

export function FeaturedImage({ src }: { src: string }) {
  return (
    <div className="relative my-8 aspect-video overflow-hidden rounded-lg border border-border bg-subtle">
      <Image
        src={src}
        alt=""
        fill
        preload
        fetchPriority="high"
        sizes="(min-width: 768px) 720px, 100vw"
        className="object-cover"
      />
    </div>
  );
}
