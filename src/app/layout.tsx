import type { Metadata } from "next";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/manrope/index.css";
import "./globals.css";
import { site } from "@/config/site";
import Frame from "@/components/Frame";
import ChatWidget from "@/components/ChatWidget";
import { JsonLd, meta } from "@/components/Pages";
import "./inside.css";
export const metadata: Metadata = {
  ...meta(
    site.name,
    "/",
    "Explore belt, roller, telescopic and assembly line conveyors designed, manufactured and commissioned in Manesar, India.",
  ),
  metadataBase: new URL(site.origin),
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <JsonLd
          value={{
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            name: site.name,
            url: site.origin,
            logo: site.origin + site.logo,
            image: site.origin + "/hero.webp",
            telephone: site.phone,
            email: site.email,
            address: site.address,
            slogan: site.tagline,
          }}
        />
        <Frame>{children}</Frame>
        <ChatWidget title="Chat with Fareen" />
      </body>
    </html>
  );
}
