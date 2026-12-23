import type { Figure } from '../content/projects';
import { AgentTrace } from './AgentTrace';
import { Chunker } from './Chunker';
import { ConfusionMatrix } from './ConfusionMatrix';
import { FareScatter } from './FareScatter';
import { PolicyDesk } from './PolicyDesk';
import { SliceGrid } from './SliceGrid';

export function ProjectFigure({ figure }: { figure: Figure }) {
  switch (figure) {
    case 'astra': return <ConfusionMatrix />;
    case 'fares': return <FareScatter />;
    case 'slices': return <SliceGrid />;
    case 'agents': return <AgentTrace />;
    case 'policy': return <PolicyDesk />;
    case 'chunks': return <Chunker />;
  }
}
