import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { LivingHero } from './components/LivingHero';
import { RealityCheckSection } from './components/RealityCheckSection';
import { RiverForkSection } from './components/RiverForkSection';
import { RiverJourneySection } from './components/RiverJourneySection';
import { DiagnosticSection } from './components/DiagnosticSection';
import { ConsultationFooter } from './components/ConsultationFooter';
import { PATH_1_BENDS, PATH_2_BENDS } from './data/fieldGuideContent';
import { ConsultationInterest } from './utils/diagnostic';

export default function App() {
  const [selectedInterest, setSelectedInterest] = useState<ConsultationInterest>('not-sure');

  return (
    <div className="min-h-screen bg-[#0A0E12] text-[#F4F6F8]">
      <Navbar />

      <main>
        {/* Section 01: Interactive Living Hero */}
        <LivingHero />

        {/* Section 02: The Reality Check + 4 Verified 2025–2026 Research Stats */}
        <RealityCheckSection />

        {/* Section 03: The Fork in the River */}
        <RiverForkSection />

        {/* Section 04: Path 1 — Red High Desert River Journey */}
        <RiverJourneySection
          id="path-1"
          sectionKicker="03. Path 1 · Oregon High Desert Red River"
          pathTitle="AI Team Training & Monthly Advisory"
          frameFolder="/media/frames/river-red"
          frameCount={120}
          posterSrc="/media/river-red-still.jpeg"
          videoAlt="Oregon High Desert canyon river with glowing copper light current moving upstream"
          accent="copper"
          bends={PATH_1_BENDS}
          ctaLabel="Ask About Path 1 Training"
          onSelectInterest={() => setSelectedInterest('path-1')}
        />

        {/* Section 05: Path 2 — Blue Forest River Journey */}
        <RiverJourneySection
          id="path-2"
          sectionKicker="04. Path 2 · PNW Evergreen Alpine-Blue River"
          pathTitle="Done-For-You Websites & Automation"
          frameFolder="/media/frames/river-blue"
          frameCount={120}
          posterSrc="/media/river-blue-still.jpeg"
          videoAlt="Pacific Northwest evergreen forest river with glowing alpine-blue light current moving upstream"
          accent="alpine"
          bends={PATH_2_BENDS}
          ctaLabel="Ask About Path 2 & Founding Spots"
          onSelectInterest={() => setSelectedInterest('path-2')}
        />

        {/* Section 06: Interactive "Which Path Fits Your Business?" Diagnostic + Fictional Examples */}
        <DiagnosticSection onSelectRecommendation={setSelectedInterest} />

        {/* Section 07: Consultation Form, Direct Local Contact & Footer */}
        <ConsultationFooter
          selectedInterest={selectedInterest}
          onInterestChange={setSelectedInterest}
        />
      </main>
    </div>
  );
}
