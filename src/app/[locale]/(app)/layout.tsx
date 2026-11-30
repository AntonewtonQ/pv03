import { setRequestLocale } from "next-intl/server";
import { PhoneStage } from "@/components/phone/phone-stage";

/** Todos os ecrãs da app partilham o mesmo shell (o telemóvel). */
export default async function AppLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  setRequestLocale((await params).locale);
  return <PhoneStage>{children}</PhoneStage>;
}
