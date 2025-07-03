
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Shield, Key, Lock, Eye, Server, CheckCircle } from "lucide-react";
import { Card } from "@/components/ui/card";

const Security = () => {
  const securityFeatures = [
    {
      icon: <Key className="w-8 h-8 text-indigo-600" />,
      title: "AES-256 Encryption",
      description: "Military-grade encryption ensures your data is protected with the highest security standards."
    },
    {
      icon: <Eye className="w-8 h-8 text-indigo-600" />,
      title: "Zero-Knowledge Protocol",
      description: "We never have access to your encryption keys or unencrypted data."
    },
    {
      icon: <Server className="w-8 h-8 text-indigo-600" />,
      title: "Distributed Architecture",
      description: "No single point of failure with data distributed across multiple secure nodes."
    }
  ];

  const certifications = [
    "SOC 2 Type II Compliant",
    "GDPR Compliant",
    "HIPAA Ready",
    "ISO 27001 Certified",
    "Regular Security Audits",
    "Bug Bounty Program"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              <span className="text-indigo-600">Security</span> First, Always
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Your data security is our top priority. Learn about our comprehensive security measures and certifications.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-3 gap-8 mb-16">
            {securityFeatures.map((feature, index) => (
              <Card key={index} className="p-8 text-center">
                <div className="mb-4 flex justify-center">{feature.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </Card>
            ))}
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">Certifications & Compliance</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {certifications.map((cert, index) => (
                <div key={index} className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-gray-700">{cert}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Security;
