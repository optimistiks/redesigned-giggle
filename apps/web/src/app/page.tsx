import { Page } from '@/layers/app/ui/Page';
import { HomePage } from '@/layers/pages/home/ui/HomePage';

export default function Home() {
  return (
    <Page back={false}>
      <HomePage />
    </Page>
  );
}
