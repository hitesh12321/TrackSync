import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Monitor, Smartphone, Settings } from "lucide-react";
import heroBanner from "@/assets/hero-banner.png";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      {/* Hero Section */}
      <div className="w-full max-w-6xl mx-auto mb-12 text-center">
        <img 
          src={heroBanner}
          alt="CampusAttend - QR + Selfie Attendance System"
          className="w-full max-w-4xl mx-auto rounded-2xl shadow-glow mb-8"
        />
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Interactive prototype demonstrating QR code + selfie attendance system with real-time teacher dashboard and mobile student interface
        </p>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="p-8 shadow-card transition-smooth hover:shadow-glow">
            <Monitor className="w-16 h-16 mx-auto mb-4 text-primary" />
            <h3 className="text-xl font-semibold mb-3">Teacher Dashboard</h3>
            <p className="text-muted-foreground mb-6">
              Start sessions, view QR codes, and manage attendance in real-time
            </p>
            <Link to="/teacher">
              <Button className="w-full gradient-primary">
                Open Teacher View
              </Button>
            </Link>
          </Card>

          <Card className="p-8 shadow-card transition-smooth hover:shadow-glow">
            <Smartphone className="w-16 h-16 mx-auto mb-4 text-accent" />
            <h3 className="text-xl font-semibold mb-3">Student App</h3>
            <p className="text-muted-foreground mb-6">
              Enter codes, take selfies, and mark attendance from mobile
            </p>
            <Link to="/student">
              <Button variant="outline" className="w-full">
                Open Student View
              </Button>
            </Link>
          </Card>

          <Card className="p-8 shadow-card transition-smooth hover:shadow-glow">
            <Settings className="w-16 h-16 mx-auto mb-4 text-warning" />
            <h3 className="text-xl font-semibold mb-3">Demo Controls</h3>
            <p className="text-muted-foreground mb-6">
              Configure recognition outcomes and simulation settings
            </p>
            <Button variant="secondary" className="w-full" disabled>
              Built into Dashboard
            </Button>
          </Card>
        </div>

        <div className="bg-muted/50 rounded-lg p-6 max-w-2xl mx-auto">
          <h4 className="font-semibold mb-2">Prototype Demo Flow:</h4>
          <p className="text-sm text-muted-foreground">
            1. Teacher starts session → 2. Student enters code & takes selfie → 
            3. System processes recognition → 4. Teacher reviews & finalizes
          </p>
        </div>
      </div>
    </div>
  );
};

export default Index;