import { Page } from '@/layers/pages/page-shell/ui/Page';

import { InitDataUserSection } from './InitDataUserSection';

export function HomePage() {
  return (
    <Page back={false}>
      <p>This is a shell</p>
      <InitDataUserSection />
    </Page>
  );
}
