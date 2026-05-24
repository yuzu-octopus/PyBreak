import { MarkdownPanel } from './MarkdownPanel';
import { draculaColors } from '../theme/dracula';
import content from '../content/how-to-use.md?raw';

export function HowToUsePanel() {
  return <MarkdownPanel content={content} accent={draculaColors.cyan} />;
}
