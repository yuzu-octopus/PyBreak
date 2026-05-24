import { MarkdownPanel } from './MarkdownPanel';
import { draculaColors } from '../theme/dracula';
import content from '../content/references.md?raw';

export function ReferencesPanel() {
  return <MarkdownPanel content={content} accent={draculaColors.purple} />;
}
