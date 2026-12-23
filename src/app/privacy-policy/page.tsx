import type { Metadata } from "next";
import { LegalText } from "@/components/ui/LegalText";
import { Section } from "@/components/ui/Section";
import { legal } from "@/content/placeholders";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <Section>
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">Privacy Policy</h1>
      <LegalText text={legal.privacyPolicy} />
    </Section>
  );
}
