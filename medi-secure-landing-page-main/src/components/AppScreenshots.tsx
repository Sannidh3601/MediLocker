import { Card } from "@/components/ui/card";

const AppScreenshots = () => {
  const screenshots = [
    {
      title: "Secure File Management",
      description: "Organize your files with intuitive folder structures and powerful search capabilities.",
      image: "home.jpg" // Path to the home image
    },
    {
      title: "Real-time Sync",
      description: "See your files update instantly across all your devices with visual sync indicators.",
      image: "records.jpg" // Path to the records image
    },
    {
      title: "Advanced Security",
      description: "Monitor your security status and manage encryption settings with ease.",
      image: "upload.jpg" // Path to the upload image
    }
  ];

  return (
    <section className="py-20 lg:py-32 bg-gradient-to-br from-indigo-50 to-purple-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            Beautiful Design Meets <span className="text-indigo-600">Powerful Functionality</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Experience a clean, intuitive interface that makes managing your decentralized storage simple and enjoyable.
          </p>
        </div>
        
        <div className="grid lg:grid-cols-3 gap-8">
          {screenshots.map((screenshot, index) => (
            <Card key={index} className="group overflow-hidden hover:shadow-2xl transition-all duration-500 border-0 bg-white">
              <div className="relative w-[423px] h-[931px] overflow-hidden rounded-3xl mx-auto">
                <img
                  src={screenshot.image}
                  alt={screenshot.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{screenshot.title}</h3>
                <p className="text-gray-600">{screenshot.description}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AppScreenshots;