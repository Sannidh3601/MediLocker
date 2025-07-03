
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Smartphone, Download, Star, Shield } from "lucide-react";

const MobileApps = () => {
  const appFeatures = [
    "Offline file access",
    "Biometric authentication",
    "Background sync",
    "Photo backup",
    "Document scanner",
    "Secure sharing"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              <span className="text-indigo-600">Mobile Apps</span> for Every Device
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Take your secure storage everywhere with our native mobile applications for iOS and Android.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
            <div>
              <div className="flex items-center gap-4 mb-6">
                <Smartphone className="w-12 h-12 text-indigo-600" />
                <div>
                  <h2 className="text-3xl font-bold text-gray-900">Native Mobile Experience</h2>
                  <p className="text-gray-600">Built specifically for mobile with intuitive touch interfaces</p>
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4 mb-8">
                {appFeatures.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-green-600" />
                    <span className="text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button className="bg-gray-900 hover:bg-gray-800 text-white flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Download for iOS
                </Button>
                <Button className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Download for Android
                </Button>
              </div>
            </div>
            
            <div className="relative">
              <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl p-8 text-white">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold">App Store Rating</h3>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
                <div className="text-4xl font-bold mb-2">4.9/5</div>
                <p className="text-indigo-100">Based on 10,000+ reviews</p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6 text-center">
              <div className="text-3xl font-bold text-indigo-600 mb-2">1M+</div>
              <p className="text-gray-600">Downloads</p>
            </Card>
            <Card className="p-6 text-center">
              <div className="text-3xl font-bold text-indigo-600 mb-2">4.9★</div>
              <p className="text-gray-600">App Store Rating</p>
            </Card>
            <Card className="p-6 text-center">
              <div className="text-3xl font-bold text-indigo-600 mb-2">99.9%</div>
              <p className="text-gray-600">Uptime</p>
            </Card>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default MobileApps;
