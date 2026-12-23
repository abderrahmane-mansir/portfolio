import Image from "next/image";

export function OrganizationLogo({ file }: { file: string }) {
  const fireLirn = file === "firelirn.jpg";
  return (
    <span
      className={`relative block size-full overflow-hidden rounded-xl ring-1 ring-black/5 ${fireLirn ? "bg-black" : "bg-white"}`}
    >
      <Image
        src={`/logos/${file}`}
        alt=""
        fill
        unoptimized={file.endsWith(".svg")}
        sizes={fireLirn ? "132px" : "56px"}
        className={
          fireLirn ? "scale-[2.35] object-cover" : "object-contain p-1"
        }
      />
    </span>
  );
}
