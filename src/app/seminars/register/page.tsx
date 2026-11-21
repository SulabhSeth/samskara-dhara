import type { Metadata } from "next";
import RegisterForm from "@/components/RegisterForm";
import { Container, PageHero } from "@/components/ui";
import { site, upcomingSeminars } from "@/data/site";

export const metadata: Metadata = {
  title: "Seminar Registration",
  description: "Register for an upcoming Samskara Dhara seminar.",
};

export default function RegisterPage() {
  return (
    <>
      <PageHero
        eyebrow="Seminar Registration"
        title="Reserve Your Place"
                subtitle="Offered on a voluntary donation basis. The joining link will be shared with registered participants."
      />
      <Container className="max-w-xl py-14">
        <RegisterForm
          seminars={upcomingSeminars.map((s) => s.title)}
          groupLink={site.seminarWhatsappGroup}
          chatLink={site.whatsappLink}
                    schedules={Object.fromEntries(
            upcomingSeminars.map((s) => [s.title, s.schedule ?? []]),
          )}
        />
      </Container>
    </>
  );
}
