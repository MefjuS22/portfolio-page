import { useEffect } from 'react';
import './styles/portfolio.css';
import { Background } from './components/Background';
import { Career } from './components/Career';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Nav } from './components/Nav';
import { ProductStory } from './components/ProductStory';
import { RoleStage } from './components/RoleStage';
import { Stack } from './components/Stack';
import { startEnergyField } from './effects/energyField';
import { startScrub } from './effects/scrub';
import { startSoftSnap } from './effects/softSnap';

function usePageEffects() {
  useEffect(() => {
    const stops = [startScrub(), startSoftSnap()];
    const glow = document.querySelector<HTMLElement>('.page-glow');
    const canvas = document.querySelector<HTMLCanvasElement>('#energy-field');
    if (glow && canvas) stops.push(startEnergyField(glow, canvas));
    return () => stops.forEach((stop) => stop());
  }, []);
}

export default function App() {
  usePageEffects();

  return (
    <>
      <Background />
      <Nav />
      <main id="main">
        <Hero />
        <RoleStage />
        <ProductStory />
        <Career />
        <Stack />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
