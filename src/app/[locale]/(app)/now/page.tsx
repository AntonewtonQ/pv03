import { setRequestLocale } from "next-intl/server";
import { NowScreen } from "@/components/screens/now-screen";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return pageMetadata((await params).locale, "now");
}

export default async function NowPage({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  return <NowScreen />;
}
