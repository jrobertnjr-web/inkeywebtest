import { Hero } from "@/components/home/Hero";
import { MomentsStrip } from "@/components/home/MomentsStrip";
import { TeamTeaser } from "@/components/home/TeamTeaser";
import { FindYourDj } from "@/components/home/FindYourDj";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Reviews } from "@/components/home/Reviews";
import { JustForFun } from "@/components/home/JustForFun";
import { BookingCTA } from "@/components/home/BookingCTA";

export default function Home() {
  return (
    <>
      <Hero />
      <MomentsStrip />
      <TeamTeaser />
      <FindYourDj />
      <HowItWorks />
      <Reviews />
      <JustForFun />
      <BookingCTA />
    </>
  );
}
