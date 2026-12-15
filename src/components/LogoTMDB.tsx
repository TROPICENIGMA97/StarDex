import Image from "next/image";

// Logo oficial aprobado por TMDB para atribución (https://www.themoviedb.org/about/logos-attribution).
export const LOGO_TMDB =
  "https://www.themoviedb.org/assets/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg";

export default function LogoTMDB({ alto = 12 }: { alto?: number }) {
  return (
    <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center">
      <Image src={LOGO_TMDB} alt="TMDB" width={alto * 7.6} height={alto} style={{ height: alto, width: "auto" }} />
    </a>
  );
}
