
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Star, Users, Award } from "lucide-react";

const DownloadSection = () => {
  return (
    <section className="py-20 lg:py-32 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl lg:text-5xl font-bold mb-6">
            Ready to Secure Your Data?
          </h2>
          <p className="text-xl text-gray-200 max-w-3xl mx-auto mb-8">
            Join millions of users who trust Medilocker with their most important files. 
            Download now and experience the future of decentralized storage.
          </p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button size="lg" className="bg-white text-indigo-900 hover:bg-gray-100 px-8 py-4 text-lg font-semibold">
                <Download className="w-5 h-5 mr-2" />
                Download for iOS
              </Button>
              <Button size="lg" className="bg-white text-indigo-900 hover:bg-gray-100 px-8 py-4 text-lg font-semibold">
                <Download className="w-5 h-5 mr-2" />
                Download for Android
              </Button>
            </div>
            
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="space-y-2">
                <div className="flex items-center justify-center gap-1">
                  <Star className="w-5 h-5 text-yellow-400 fill-current" />
                  <span className="text-2xl font-bold">4.9</span>
                </div>
                <p className="text-sm text-gray-300">App Store Rating</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-center gap-1">
                  <Users className="w-5 h-5 text-blue-400" />
                  <span className="text-2xl font-bold">2M+</span>
                </div>
                <p className="text-sm text-gray-300">Active Users</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-center gap-1">
                  <Award className="w-5 h-5 text-green-400" />
                  <span className="text-2xl font-bold">99.9%</span>
                </div>
                <p className="text-sm text-gray-300">Uptime</p>
              </div>
            </div>
          </div>
          
          <Card className="bg-white/10 backdrop-blur-lg border-white/20 text-white">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-6">What our users say</h3>
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-1">
                    {[1,2,3,4,5].map((star) => (
                      <Star key={star} className="w-4 h-4 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-200 italic">
                    "Finally, a storage solution I can trust with my sensitive documents. 
                    The encryption is top-notch and the interface is beautiful."
                  </p>
                  <p className="text-sm text-gray-300">- Sarah Chen, Privacy Advocate</p>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-1">
                    {[1,2,3,4,5].map((star) => (
                      <Star key={star} className="w-4 h-4 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-200 italic">
                    "The sync speed is incredible and I love knowing my files are 
                    distributed securely across the network."
                  </p>
                  <p className="text-sm text-gray-300">- Marcus Rodriguez, Tech Entrepreneur</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default DownloadSection;
