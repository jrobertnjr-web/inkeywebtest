import { Hero } from "@/components/home/Hero";
import { DjMatch } from "@/components/home/DjMatch";
import { StatsStrip } from "@/components/home/StatsStrip";
import { JustForFun } from "@/components/home/JustForFun";
import { Reviews } from "@/components/home/Reviews";
import { WhyInkey } from "@/components/home/WhyInkey";
import { MomentsStrip } from "@/components/home/MomentsStrip";
import { VideoHighlight } from "@/components/home/VideoHighlight";
import { HowItWorks } from "@/components/home/HowItWorks";
import { TeamTeaser } from "@/components/home/TeamTeaser";
import { BookingCTA } from "@/components/home/BookingCTA";
import { FAQ } from "@/components/home/FAQ";

export default function Home() {
  return (
    <>
      <Hero />
      <MomentsStrip />
      <TeamTeaser />
      <DjMatch />
      <HowItWorks />
      <Reviews />
      <StatsStrip />
      <WhyInkey />
      <VideoHighlight />
      <FAQ home />
      <JustForFun />
      <BookingCTA />
    </>
  );
}
