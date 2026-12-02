import Hero from "../../components/site/Hero";
import HowItWorks from "../../components/site/HowItWorks";
import FeaturedFacilities from "../../components/site/FeaturedFacilities";
import Announcements from "../../components/site/Announcements";

export default function Home() {
  return (
    <div className="page" id="home">
      <Hero />
      <HowItWorks />
      <FeaturedFacilities />
      <Announcements />
    </div>
  );
}
