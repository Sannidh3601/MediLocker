import { Button } from "@/components/ui/button";
import { Shield, Download, Smartphone, Cloud } from "lucide-react";
import { GrAndroid } from "react-icons/gr";
import { FaAppStoreIos } from "react-icons/fa";

const Hero = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white">
      <div className="absolute inset-0 bg-black/20"></div>
      <div className="relative container mx-auto px-4 py-20 lg:py-32">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
          <div className="lg:w-1/2 space-y-8 animate-fade-in">
            
            
            <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
              <span className="bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text text-transparent">
              Own Your Health. Securely.
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-gray-200 leading-relaxed">
              All your medical records, standardized, encrypted, and always at your fingertips.
Take control of your health data with blockchain-powered security and patient-first privacy.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex flex-col items-center gap-2">
                <FaAppStoreIos className="text-4xl text-blue-500" />
                <Button size="lg" className="bg-white text-indigo-900 hover:bg-blue-100 px-8 py-4 text-lg font-semibold">
                  <Download className="w-5 h-5 mr-2" />
                  Download for iOS
                </Button>
              </div>
              <div className="flex flex-col items-center gap-2">
                <GrAndroid className="text-4xl text-green-500" />
                <Button size="lg" className="bg-white text-indigo-900 hover:bg-gray-100 px-8 py-4 text-lg font-semibold">
                  <Download className="w-5 h-5 mr-2" />
                  Download for Android
                </Button>
              </div>
              
            </div>
            
            <div className="flex items-center gap-7 text-sm text-blue-200">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4" />
                <span>iOS & Android</span>
              </div>
              <div className="flex items-center gap-2">
                <Cloud className="w-4 h-4" />
                <span>Zero-Knowledge</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>End-to-End Encrypted</span>
              </div><div className="flex items-center gap-2 text-blue-200">
              <Shield className="w-6 h-6" />
              <span className="text-sm font-medium">Decentralized • Secure • Private</span>
            </div>
            </div>
          </div>
          
          <div className="lg:w-1/2 flex justify-center">
            <div className="relative w-full max-w-md">
              <div className="relative w-full pb-[56.25%] h-0 overflow-hidden rounded-2xl border border-white/20 shadow-2xl">
                <iframe
                  className="absolute top-0 left-0 w-full h-full"
                  src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                  title="Medilocker Demo"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
