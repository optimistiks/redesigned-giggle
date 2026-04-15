import { InitDataUserSection } from '@/app/_components/InitDataUserSection';
import { Page } from '@/components/Page';

export default function Home() {
  return (
    <Page back={false}>
      <p>This is a shell</p>
      <InitDataUserSection />
    </Page>
  );
}
