import {
  Container,
  DescriptionList,
  Heading,
  Kbd,
  List,
  Text,
} from "@pixxl-tools/components/server";
import { messages } from "@/i18n/messages";

const about = messages.about;

const SHORTCUTS = [
  { id: "toggle", keys: ["Space"], label: about.shortcuts.togglePause },
  { id: "step", keys: ["."], label: about.shortcuts.step },
  { id: "reset", keys: ["R"], label: about.shortcuts.reset },
  { id: "depth", keys: ["↑", "↓"], label: about.shortcuts.depth },
  { id: "size", keys: ["W", "S"], label: about.shortcuts.size },
] as const;

function Keys({ keys }: { keys: readonly string[] }) {
  return (
    <span className="site-keys">
      {keys.map((key) => (
        <Kbd key={key}>{key}</Kbd>
      ))}
    </span>
  );
}

/** How to use the sandbox: pointer, keyboard, reduced motion and the color legend. */
export function AboutSection() {
  return (
    <section aria-labelledby="about-title" className="site-about" id="about">
      <Container maxWidth="full">
        <div className="site-about-intro">
          <Heading as="h2" id="about-title" size="xl">
            {about.title}
          </Heading>
          <Text>{about.intro}</Text>
          <Text tone="muted">{about.honesty}</Text>
        </div>
        <div className="site-about-grid">
          <section aria-labelledby="about-pointer">
            <Heading as="h3" id="about-pointer" size="sm">
              {about.pointerTitle}
            </Heading>
            <List variant="bullet">
              <li>{about.pointer.drag}</li>
              <li>{about.pointer.probe}</li>
              <li>{about.pointer.phone}</li>
            </List>
            <Heading as="h3" id="about-motion" size="sm">
              {about.motionTitle}
            </Heading>
            <Text size="sm">{about.motion}</Text>
          </section>
          <section aria-labelledby="about-keyboard">
            <Heading as="h3" id="about-keyboard" size="sm">
              {about.keyboardTitle}
            </Heading>
            <DescriptionList
              className="site-shortcuts"
              items={SHORTCUTS.map((shortcut) => ({
                id: shortcut.id,
                label: <Keys keys={shortcut.keys} />,
                value: shortcut.label,
              }))}
            />
            <Text size="sm" tone="muted">
              {about.keyboardNote}
            </Text>
          </section>
          <section aria-labelledby="about-legend">
            <Heading as="h3" id="about-legend" size="sm">
              {about.legendTitle}
            </Heading>
            <List className="site-legend" variant="bullet">
              <li data-legend="positive">{about.legend.positive}</li>
              <li data-legend="negative">{about.legend.negative}</li>
              <li data-legend="neutral">{about.legend.neutral}</li>
              <li>{about.legend.axes}</li>
              <li>{about.legend.vectors}</li>
              <li>{about.legend.heatmap}</li>
            </List>
          </section>
        </div>
      </Container>
    </section>
  );
}
