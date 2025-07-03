
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, MessageCircle, Heart, Trophy, Calendar, ExternalLink } from "lucide-react";

const Community = () => {
  const stats = [
    { label: "Community Members", value: "25,000+" },
    { label: "Daily Messages", value: "500+" },
    { label: "Countries", value: "80+" },
    { label: "Languages", value: "15+" }
  ];

  const channels = [
    {
      icon: <MessageCircle className="w-6 h-6 text-blue-600" />,
      name: "General Discussion",
      description: "General chat about Medilocker and privacy",
      members: "12.5k"
    },
    {
      icon: <Users className="w-6 h-6 text-green-600" />,
      name: "Developer Help",
      description: "Technical support and API discussions",
      members: "8.2k"
    },
    {
      icon: <Trophy className="w-6 h-6 text-yellow-600" />,
      name: "Feature Requests",
      description: "Share ideas for new features",
      members: "5.8k"
    },
    {
      icon: <Heart className="w-6 h-6 text-red-600" />,
      name: "Privacy Advocates",
      description: "Discussions about digital privacy",
      members: "9.1k"
    }
  ];

  const events = [
    {
      title: "Privacy & Security Webinar",
      date: "January 15, 2025",
      time: "2:00 PM PST",
      type: "Virtual Event"
    },
    {
      title: "Community Meetup - San Francisco",
      date: "January 20, 2025",
      time: "6:00 PM PST",
      type: "In-Person"
    },
    {
      title: "Developer Workshop: API Integration",
      date: "January 25, 2025",
      time: "10:00 AM PST",
      type: "Virtual Event"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Header />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              Join Our <span className="text-indigo-600">Community</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Connect with privacy advocates, developers, and users from around the world who share our mission for digital privacy.
            </p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-6 mb-16">
            {stats.map((stat, index) => (
              <Card key={index} className="p-6 text-center">
                <div className="text-3xl font-bold text-indigo-600 mb-2">{stat.value}</div>
                <div className="text-gray-600">{stat.label}</div>
              </Card>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-12 mb-16">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Community Channels</h2>
              <div className="space-y-4">
                {channels.map((channel, index) => (
                  <Card key={index} className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="flex items-start gap-4">
                      <div className="p-2 bg-gray-50 rounded-lg">{channel.icon}</div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900 mb-1">{channel.name}</h3>
                        <p className="text-gray-600 mb-2">{channel.description}</p>
                        <div className="text-sm text-indigo-600">{channel.members} members</div>
                      </div>
                      <ExternalLink className="w-5 h-5 text-gray-400 hover:text-indigo-600" />
                    </div>
                  </Card>
                ))}
              </div>
              
              <Card className="p-6 mt-8 bg-gradient-to-br from-indigo-600 to-purple-600 text-white">
                <h3 className="text-xl font-bold mb-4">Join Discord</h3>
                <p className="mb-4">
                  Connect with our community on Discord for real-time discussions and support.
                </p>
                <Button className="bg-white text-indigo-600 hover:bg-gray-100">
                  Join Discord Server
                </Button>
              </Card>
            </div>
            
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Upcoming Events</h2>
              <div className="space-y-6">
                {events.map((event, index) => (
                  <Card key={index} className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-indigo-50 rounded-lg">
                        <Calendar className="w-6 h-6 text-indigo-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">{event.title}</h3>
                        <div className="space-y-1 text-sm text-gray-600">
                          <div>📅 {event.date}</div>
                          <div>🕐 {event.time}</div>
                          <div>📍 {event.type}</div>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        Register
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
              
              <Card className="p-6 mt-8">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Community Guidelines</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <div>• Be respectful and inclusive</div>
                  <div>• No spam or self-promotion</div>
                  <div>• Help others when you can</div>
                  <div>• Stay on topic in each channel</div>
                  <div>• Report inappropriate behavior</div>
                </div>
              </Card>
            </div>
          </div>

          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Ready to Join?</h2>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Become part of a growing community that's passionate about privacy, security, and decentralized storage.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3">
                Join Discord
              </Button>
              <Button variant="outline" className="px-8 py-3">
                Follow on Twitter
              </Button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Community;
