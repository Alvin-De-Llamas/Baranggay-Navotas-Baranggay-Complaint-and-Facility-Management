import Hero from "../components/Hero";
import HowItWorks from "../components/HowItWorks";
import FeaturedFacilities from "../components/FeaturedFacilities";
import Announcements from "../components/Announcements";

export default function Home({ onNavigate }) {
  return (
    <div className="page" id="home">
      <Hero />
      <HowItWorks />
      <FeaturedFacilities onNavigate={onNavigate} />
      <Announcements />
    </div>
  );
}