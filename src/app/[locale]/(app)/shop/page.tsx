import { setRequestLocale } from "next-intl/server";
import { ShopScreen } from "@/components/screens/shop-screen";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata((await params).locale, "shop");
}

export default async function ShopPage({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  return <ShopScreen />;
}
