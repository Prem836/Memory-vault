import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Heart, Lock, Clock, Map, Sparkles, Upload } from "lucide-react";
import { Link } from "react-router-dom";

const Index = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-warm opacity-50" />
        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="max-w-4xl mx-auto text-center animate-fade-in-up">
            <div className="inline-block mb-6">
              <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full shadow-soft">
                <Heart className="w-4 h-4 text-primary animate-float" />
                <span className="text-sm font-medium text-muted-foreground">
                  Preserving memories for future generations
                </span>
              </div>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary via-foreground to-primary bg-clip-text text-transparent">
              Re:Link
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground mb-4">
              Memory Vault for the Lost Web
            </p>
            
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              In a world where digital memories fade away, we preserve what matters most. 
              Secure, emotional, timeless — your memories deserve a forever home.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Link to="/auth">
                <Button size="lg" className="gap-2 shadow-medium hover:shadow-strong transition-smooth">
                  <Upload className="w-5 h-5" />
                  Start Preserving
                </Button>
              </Link>
              <Link to="/vault">
              <Button variant="outline" size="lg" className="gap-2">
                <Sparkles className="w-5 h-5" />
                Explore Features
              </Button>
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
              {[
                { icon: Lock, label: "End-to-End Encrypted", color: "text-primary" },
                { icon: Heart, label: "Emotion-Tagged", color: "text-emotion-nostalgia" },
                { icon: Clock, label: "Time Capsule Mode", color: "text-emotion-milestone" },
                { icon: Map, label: "Memory Mapping", color: "text-emotion-peace" },
              ].map((feature, i) => (
                <div
                  key={i}
                  className="bg-card p-4 rounded-xl shadow-soft hover:shadow-medium transition-smooth animate-scale-in"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <feature.icon className={`w-6 h-6 mx-auto mb-2 ${feature.color}`} />
                  <p className="text-sm font-medium">{feature.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">A Digital Home for Humanity's Memories</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Built for security, designed for emotion, preserved for eternity
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: "Smart Organization",
                  description: "AI-powered tagging detects emotions, faces, and moments. Find memories by feeling, not just keywords.",
                  icon: Sparkles,
                  gradient: "gradient-memory",
                },
                {
                  title: "Vault Security",
                  description: "Military-grade encryption keeps your most precious memories safe. Create hidden collections with vault mode.",
                  icon: Lock,
                  gradient: "gradient-warm",
                },
                {
                  title: "Time Capsules",
                  description: "Lock memories until a future date. Create legacy keys for loved ones. Your stories, your timeline.",
                  icon: Clock,
                  gradient: "gradient-emotional",
                },
              ].map((feature, i) => (
                <div
                  key={i}
                  className="bg-background rounded-2xl p-8 shadow-soft hover:shadow-strong transition-smooth animate-fade-in"
                  style={{ animationDelay: `${i * 0.2}s` }}
                >
                  <div className={`w-14 h-14 ${feature.gradient} rounded-xl flex items-center justify-center mb-6 shadow-medium`}>
                    <feature.icon className="w-7 h-7 text-primary-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 gradient-emotional opacity-30" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Every Memory Deserves to Be Remembered
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Don't let digital decay erase your story. Start preserving today, for tomorrow's memories.
            </p>
            <Link to="/auth">
              <Button size="lg" className="gap-2 shadow-strong">
                <Heart className="w-5 h-5" />
                Begin Your Journey
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card py-8 border-t">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p className="text-sm">
            © 2024 Re:Link. Preserving humanity's digital memories, one moment at a time.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
