
import { Shield, Lock, Zap, Globe, Users, Database } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Features = () => {
  const features = [
    {
      icon: Shield,
      title: "Military-Grade Security",
      description: "Your files are protected with AES-256 encryption and distributed across multiple nodes for maximum security."
    },
    {
      icon: Lock,
      title: "Zero-Knowledge Privacy",
      description: "Only you have access to your data. We can't see your files even if we wanted to - true privacy by design."
    },
    {
      icon: Zap,
      title: "Lightning Fast Sync",
      description: "Advanced deduplication and compression technology ensures your files sync instantly across all devices."
    },
    {
      icon: Globe,
      title: "Global Availability",
      description: "Access your files from anywhere in the world with our distributed network of storage nodes."
    },
    {
      icon: Users,
      title: "Secure Sharing",
      description: "Share files and folders with end-to-end encryption. Control permissions and access with ease."
    },
    {
      icon: Database,
      title: "Unlimited Storage",
      description: "Scale your storage needs without limits. Pay only for what you use with transparent pricing."
    }
  ];

  return (
    <section className="py-20 lg:py-32 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            Why Choose <span className="text-indigo-600">Medilocker</span>?
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Experience the future of file storage with cutting-edge decentralized technology 
            that prioritizes your privacy and security above everything else.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card 
              key={index} 
              className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-gray-50 to-blue-50 hover:scale-105"
            >
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-8 h-8" />
                </div>
                <CardTitle className="text-xl font-bold text-gray-900">
                  {feature.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
