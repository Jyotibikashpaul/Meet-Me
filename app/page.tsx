"use client"


import { BackgroundGradient } from "@/components/landing/Backgroundgradient";
import Cta from "@/components/landing/Cta";
import Features from "@/components/landing/Features";
import Hero from "@/components/landing/Hero";
import Howitworks from "@/components/landing/How-it-works";
import Pricing from "@/components/landing/Pricing";
import { MotionDiv } from "@/components/ui/motion-div";
import { PricingTable, useUser } from "@clerk/nextjs";

export default function Home() {
  const { user, isLoaded } = useUser();

  console.log("User:", user);
  console.log("Loaded:", isLoaded);
  return (
    <div className="relative min-h-screen">
      <BackgroundGradient />
      <div className="relative z-10">
        <MotionDiv initial={{ opacity: 0, y: 20 }} transition={{ duration: 0.6 }}>
          <Hero />
        </MotionDiv>
        <MotionDiv initial={{ opacity: 0, y: 30 }} transition={{ duration: 0.6, delay: 0.1 }}>
          <Features />
        </MotionDiv>
        <MotionDiv initial={{ opacity: 0, y: 30 }} transition={{ duration: 0.6, delay: 0.2 }}>
          <Howitworks />
        </MotionDiv>



        <MotionDiv initial={{ opacity: 0, y: 30 }} transition={{ duration: 0.6, delay: 0.3 }}>
          <Pricing />
        </MotionDiv>
        <MotionDiv initial={{ opacity: 0, y: 30 }} transition={{ duration: 0.6, delay: 0.4 }}>
          <Cta />
        </MotionDiv>

        {/* PricingTable is disabled unless Clerk billing is fully enabled */}
        {/* <PricingTable/> */}
      </div>

    </div>
  );
}
