import Image from "next/image";

export function OrganizationLogo({ file }: { file: string }) {
  return (
    <span className="relative block size-full rounded-xl bg-white ring-1 ring-black/5">
      <Image
        src={`/logos/${file}`}
        alt=""
        fill
        unoptimized={file.endsWith(".svg")}
        sizes="56px"
        className="object-contain p-1"
      />
    </span>
  );
}
