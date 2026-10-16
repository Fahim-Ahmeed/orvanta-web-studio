import Image from "next/image";

export interface ResolvedMedia {
  url: string;
  altText?: string;
  displayName?: string;
}

interface MediaImageProps {
  media: ResolvedMedia | null | undefined;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export function MediaImage({
  media,
  className = "",
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
}: MediaImageProps) {
  if (!media?.url) return null;

  return (
    <div
      className={`relative min-w-0 overflow-hidden rounded-2xl ${className}`}
    >
      <Image
        src={media.url}
        alt={media.altText || media.displayName || "Section image"}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
    </div>
  );
}
