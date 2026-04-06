"use client"

import { PricingTable, useUser } from "@clerk/nextjs";

export default function Home() {
  const { user, isLoaded } = useUser();

  console.log("User:", user);
  console.log("Loaded:", isLoaded);
  return (
    <div>
      <h1>Hello deya</h1>
      {/* PricingTable is disabled unless Clerk billing is fully enabled */}
      <PricingTable/>
    </div>
  );
}
