
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Shield, Lock, Cloud, Smartphone, Users, Zap } from "lucide-react";
import { Card } from "@/components/ui/card";

const Features = () => {
  const features = [
    {
      icon: <Shield className="w-8 h-8 text-indigo-600" />,
      title: "End-to-End Encryption",
      description: "Your files are encrypted before they leave your device and remain encrypted in our decentralized network."
    },
    {
      icon: <Lock className="w-8 h-8 text-indigo-600" />,
      title: "Zero-Knowledge Architecture",
      description: "We can't see your data, even if we wanted to. Your privacy is guaranteed by design."
    },
    {
      icon: <Cloud className="w-8 h-8 text-indigo-600" />,
      title: "Decentralized Storage",
      description: "Your files are distributed across multiple nodes, ensuring high availability and redundancy."
    },
    {
      icon: <Smartphone className="w-8 h-8 text-indigo-600" />,
      title: "Cross-Platform Sync",
      description: "Access your files seamlessly across all your devices with real-time synchronization."
    },
    {
      icon: <Users className="w-8 h-8 text-indigo-600" />,
      title: "Secure Sharing",
      description: "Share files and folders with end-to-end encryption and granular permission controls."
    },
    {
      icon: <Zap className="w-8 h-8 text-indigo-600" />,
      title: "Lightning Fast",
      description: "Advanced caching and optimized protocols ensure blazing fast file transfers."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              Powerful Features for <span className="text-indigo-600">Complete Security</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Discover all the features that make Medilocker the most secure and private decentralized storage solution.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Features;
