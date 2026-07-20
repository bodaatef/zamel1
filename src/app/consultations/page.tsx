import { ConsultationSection } from "@/components/consultations/ConsultationSection";

export const metadata = {
  title: "استشارات قانونية | زميل",
  description: "احجز استشارة قانونية مع محامي متخصص في الوقت الذي يناسبك",
};

export default function ConsultationsPage() {
  return (
    <div className="min-h-screen">
      <ConsultationSection />
    </div>
  );
}
