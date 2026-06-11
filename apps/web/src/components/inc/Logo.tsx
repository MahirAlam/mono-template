import Image from "next/image";
import Link from "next/link";
import { env } from "@/lib/env";

const Logo = () => {
  return (
    <>
      <Link href="/" className="flex items-center gap-2 group">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center">
          <Image
            src="/logo.svg"
            alt={`${env.NEXT_PUBLIC_APP_NAME} Logo`}
            width={32}
            height={32}
            className="w-full h-full object-contain"
          />
        </div>
        <span className="text-lg font-bold gradient-text">mono-tamplate</span>
      </Link>
      <p className="text-sm text-muted-foreground text-center md:text-left max-w-xs">
        Production-ready SaaS starter kit. Build faster, ship smarter.
      </p>
    </>
  );
};

export default Logo;
