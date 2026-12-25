import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import Hero from '../components/landing/Hero.jsx';
import Stats from '../components/landing/Stats.jsx';
import HowItWorks from '../components/landing/HowItWorks.jsx';
import TechnologyRow from '../components/landing/TechnologyRow.jsx';
import FeatureCards from '../components/landing/FeatureCards.jsx';
import CTA from '../components/landing/CTA.jsx';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-op-bg font-sans text-op-text antialiased">
      <Navbar />
      <main>
        <Hero />
        <Stats />
        <HowItWorks />
        <TechnologyRow />
        <FeatureCards />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
