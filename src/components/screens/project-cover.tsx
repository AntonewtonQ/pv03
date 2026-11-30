import Image from "next/image";

/** Capa do projeto ou placeholder neutro "[capa — Nome]". */
export function ProjectCoverImage({
  src,
  name,
  placeholder,
  className,
  sizes,
  priority = false,
}: {
  src: string | null;
  name: string;
  placeholder: string;
  className: string;
  sizes: string;
  priority?: boolean;
}) {
  return (
    <span className={`relative block overflow-hidden ${className}`}>
      {src ? (
        <Image
          src={src}
          alt={name}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover object-top"
        />
      ) : (
        <span className="flex h-full items-center justify-center text-xs text-ui-muted">
          {placeholder}
        </span>
      )}
    </span>
  );
}
