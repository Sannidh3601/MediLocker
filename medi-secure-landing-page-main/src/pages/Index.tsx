
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import AppScreenshots from "@/components/AppScreenshots";
import DownloadSection from "@/components/DownloadSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header />
      <div className="pt-16">
        <Hero />
        <div id="features">
          <Features />
        </div>
        <div id="screenshots">
          <AppScreenshots />
        </div>
        <div id="download">
          <DownloadSection />
        </div>
        <Footer />
      </div>
    </div>
  );
};

export default Index;
