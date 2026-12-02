import { ExplorerProvider } from '@/components/ExplorerContext';
import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Proof from '@/components/Proof';
import Record from '@/components/Record';
import Lights from '@/components/Lights';
import Wards from '@/components/Wards';
import Films from '@/components/Films';
import { Continuity, Footer, Honours, Journey, Ticket, Voice, World } from '@/components/Sections';
import Posters from '@/components/Posters';
import Join from '@/components/Join';
import MobileBar from '@/components/MobileBar';
import Reveals from '@/components/Reveals';

export default function Home() {
  return (
    <ExplorerProvider>
      <Nav />
      <main id="main">
        <Hero />
        <Proof />
        <Record />
        <Lights />
        <Wards />
        <Films />
        <Continuity />
        <World />
        <Journey />
        <Honours />
        <Voice />
        <Ticket />
        <Posters />
        <Join />
      </main>
      <Footer />
      <MobileBar />
      <Reveals />
    </ExplorerProvider>
  );
}
