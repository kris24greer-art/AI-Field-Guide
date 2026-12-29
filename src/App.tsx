import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { LivingHero } from './components/LivingHero';
import { RealityCheckSection } from './components/RealityCheckSection';
import { RiverForkSection } from './components/RiverForkSection';
import { RiverJourneySection } from './components/RiverJourneySection';
import { DiagnosticSection } from './components/DiagnosticSection';
import { PathComparisonSection } from './components/PathComparisonSection';
import { ConsultationFooter } from './components/ConsultationFooter';
import { HD } from './components/HdPicture';
import { PATH_1_BENDS, PATH_2_BENDS } from './data/fieldGuideContent';
import { ConsultationInterest } from './utils/diagnostic';
import { getOrderedRivers, RiverChoice } from './utils/riverRouting';
import { useMagneticScroll } from './utils/magneticScroll';
import { useGuidedTour } from './utils/guidedTour';
import { GuidedTourProvider } from './components/GuidedTourUI';

export default function App() {
  const [selectedInterest, setSelectedInterest] = useState<ConsultationInterest>('not-sure');
  const [selectedNextRiver, setSelectedNextRiver] = useState<RiverChoice>('red');

  useMagneticScroll(selectedNextRiver);
  const guidedTour = useGuidedTour();

  const orderedRivers = getOrderedRivers(selectedNextRiver);

  return (
    <GuidedTourProvider controller={guidedTour}>
      <div className="min-h-screen bg-[#0A0E12] text-[#F4F6F8]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-lg focus:bg-[#F4F6F8] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0A0E12] focus:shadow-[0_12px_32px_rgba(0,0,0,0.65)] focus:outline-none focus:ring-2 focus:ring-[#64C8F0]"
        >
          Skip to main content
        </a>

        <Navbar />

        <main id="main-content" tabIndex={-1} className="focus:outline-none">
          {/* Section 01: Interactive Living Hero */}
          <LivingHero />

        {/* Section 02: The Reality Check + 4 Verified 2025–2026 Research Stats */}
        <RealityCheckSection />

        {/* Section 03: The Fork in the River */}
        <RiverForkSection
          selectedNextRiver={selectedNextRiver}
          onSelectNextRiver={setSelectedNextRiver}
        />

        {/* Dynamic River Journeys: whichever river is hovered/selected scrolls immediately next */}
        {orderedRivers.map((river) =>
          river === 'red' ? (
            <RiverJourneySection
              key="path-1"
              id="path-1"
              sectionKicker="Core Engine · Oregon High Desert Red River"
              pathTitle="AI Workflows & Team Training First"
              frameFolder="/media/frames/river-red"
              frameCount={240}
              posterBase={HD.riverRed}
              videoAlt="Oregon High Desert canyon river with glowing copper light current moving upstream"
              accent="copper"
              bends={PATH_1_BENDS}
              ctaLabel="Start With the $295 Pilot"
              onSelectInterest={() => setSelectedInterest('path-1')}
            />
          ) : (
            <RiverJourneySection
              key="path-2"
              id="path-2"
              sectionKicker="Path 2 · Growth Multipliers"
              pathTitle="Website & Social Growth Multipliers"
              frameFolder="/media/frames/river-blue"
              frameCount={240}
              posterBase={HD.riverBlue}
              videoAlt="Pacific Northwest evergreen forest river with glowing alpine-blue light current moving upstream"
              accent="alpine"
              bends={PATH_2_BENDS}
              ctaLabel="Ask About Growth Multipliers"
              onSelectInterest={() => setSelectedInterest('path-2')}
            />
          )
        )}

        {/* Section 06: Interactive "Which Path Fits Your Business?" Diagnostic + Fictional Examples */}
        <DiagnosticSection onSelectRecommendation={setSelectedInterest} />

        {/* Section 07: Full-Screen Side-by-Side Path 1 vs Path 2 Comparison (Second-to-Last Card) */}
        <PathComparisonSection onSelectPath={setSelectedInterest} />

          {/* Section 08: Consultation Form, Direct Local Contact & Footer */}
          <ConsultationFooter
            selectedInterest={selectedInterest}
            onInterestChange={setSelectedInterest}
          />
        </main>
      </div>
    </GuidedTourProvider>
  );
}
