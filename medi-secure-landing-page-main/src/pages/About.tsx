
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Shield, Users, Globe, Award } from "lucide-react";

const About = () => {
  const values = [
    {
      icon: <Shield className="w-8 h-8 text-indigo-600" />,
      title: "Privacy First",
      description: "We believe privacy is a fundamental right, not a privilege."
    },
    {
      icon: <Users className="w-8 h-8 text-indigo-600" />,
      title: "User Empowerment",
      description: "Giving users complete control over their data and digital identity."
    },
    {
      icon: <Globe className="w-8 h-8 text-indigo-600" />,
      title: "Open Source",
      description: "Transparency through open-source development and community collaboration."
    },
    {
      icon: <Award className="w-8 h-8 text-indigo-600" />,
      title: "Excellence",
      description: "Continuous innovation and commitment to the highest quality standards."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              About <span className="text-indigo-600">Medilocker</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We're on a mission to democratize data privacy and give everyone the tools to protect their digital life.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h2>
              <p className="text-gray-600 mb-4">
                Founded in 2023 by a team of privacy advocates and security experts, Medilocker was born from the belief 
                that everyone deserves complete control over their digital data.
              </p>
              <p className="text-gray-600 mb-4">
                After witnessing countless data breaches and privacy violations, we decided to build a different kind of 
                storage solution—one that puts users first and makes privacy the default, not an afterthought.
              </p>
              <p className="text-gray-600">
                Today, we're proud to serve millions of users worldwide who trust us to keep their most important files 
                safe and secure.
              </p>
            </div>
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-6">By the Numbers</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="text-3xl font-bold">1M+</div>
                  <div className="text-indigo-200">Active Users</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">50+</div>
                  <div className="text-indigo-200">Countries</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">99.99%</div>
                  <div className="text-indigo-200">Uptime</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">0</div>
                  <div className="text-indigo-200">Data Breaches</div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Our Values</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((value, index) => (
                <Card key={index} className="p-6 text-center">
                  <div className="mb-4 flex justify-center">{value.icon}</div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{value.title}</h3>
                  <p className="text-gray-600">{value.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default About;
