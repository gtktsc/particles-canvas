import { AboutSection } from "@/components/AboutSection";
import {
  SimulationSettingsProvider,
  SimulationWorkspace,
} from "@/features/simulation";
import { messages } from "@/i18n/messages";
import { SITE_NAME } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <h1 className="pixxl-visually-hidden">
        {SITE_NAME}: {messages.simulation.heading}
      </h1>
      <SimulationSettingsProvider>
        <SimulationWorkspace />
      </SimulationSettingsProvider>
      <AboutSection />
    </>
  );
}
