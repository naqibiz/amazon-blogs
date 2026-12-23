import { Rubik } from "next/font/google";
import "./globals.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ReduxProvider from "@/store/provider";

const rubik = Rubik({ subsets: ["latin"] });

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://itemzfinder.vercel.app";

const defaultOgImage = {
  url: "/api/og?type=home",
  width: 600,
  height: 600,
  alt: "ItemzFinder — Curated Products. Verified Specs. Better Deals.",
};

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ItemzFinder. Find Better. Save More.",
    template: "%s | ItemzFinder",
  },
  description:
    "Discover top-rated products across curated categories with verified specifications, key highlights, and live deal savings on ItemzFinder.",
  icons: {
    icon: "/assets/images/favicon.ico",
  },
  openGraph: {
    type: "website",
    siteName: "ItemzFinder",
    title: "ItemzFinder. Find Better. Save More.",
    description:
      "Discover top-rated products across curated categories with verified specifications, key highlights, and live deal savings on ItemzFinder.",
    url: "/",
    images: [defaultOgImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "ItemzFinder. Find Better. Save More.",
    description:
      "Discover top-rated products across curated categories with verified specifications, key highlights, and live deal savings on ItemzFinder.",
    images: [defaultOgImage.url],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={rubik.className}>
        <ReduxProvider>
          {children}
          <ToastContainer
            position="top-right"
            autoClose={3200}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            pauseOnHover
            draggable
            theme="dark"
            limit={3}
          />
        </ReduxProvider>
      </body>
    </html>
  );
}
