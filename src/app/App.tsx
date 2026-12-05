/* Root application component assembling pages and global overlays. */

import { TimelinePage } from '@/pages/timeline';
import TooltipLayer from '@/shared/ui/TooltipLayer';

// Top-level application shell.
const App = () => (
  <>
    <TimelinePage />
    <TooltipLayer />
  </>
);

export default App;
