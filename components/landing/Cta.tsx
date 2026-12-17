import { SignUpButton } from "@clerk/nextjs";
import { Button } from "../ui/button";
// import Link from "next/link";

export default function CtaSection() {
  return (
    <section className="relative z-10 section-container section-padding">
      <div className="rounded-lg p-8 sm:p-12 text-center">
        <div className="max-w-2xl mx-auto">
          <h2>Stop learning alone</h2>
          <p className="text-lg mb-8">
            Get matched with someone who&apos;s learning the same things. Hold
            each other accountable. Make real progress.
          </p>
          {/* <Link href="/sign-up"> */}
          <SignUpButton>
              <Button size="lg">Try it for free</Button>
          </SignUpButton>
          
          {/* </Link> */}
        </div>
      </div>
    </section>
  );
}