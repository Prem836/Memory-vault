import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Upload, Search, Grid3x3, List, Heart, Smile, MapPin, 
  Star, Calendar, Lock, Plus, ArrowLeft, LogOut, User
} from "lucide-react";
import { Link } from "react-router-dom";
import MemoryCard from "@/components/MemoryCard";
import UploadMemory from "@/components/UploadMemory";
import AIChatBot from "@/components/AIChatBot";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Memory {
  id: string;
  title: string;
  memory_type: string;
  memory_date: string | null;
  emotion: string | null;
  category: string;
  thumbnail_url: string | null;
  ai_tags: string[] | null;
  vault_locked: boolean;
}

const Vault = () => {
  const [selectedMemory, setSelectedMemory] = useState(null);
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [isLoadingMemories, setIsLoadingMemories] = useState(true);

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  // Fetch memories
  useEffect(() => {
    if (user) {
      fetchMemories();
    }
  }, [user]);

  const fetchMemories = async () => {
    try {
      setIsLoadingMemories(true);
      const { data, error } = await supabase
        .from("memories")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setMemories(data || []);
    } catch (error) {
      console.error("Error fetching memories:", error);
      toast({
        title: "Error",
        description: "Failed to load memories",
        variant: "destructive",
      });
    } finally {
      setIsLoadingMemories(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    toast({
      title: "Signed out",
      description: "You've been successfully signed out",
    });
  };

  const categories = ["All", "Family", "Friends", "Travel", "Milestones", "Legacy", "Events", "Personal"];
  
  const emotions = [
    { name: "Joy", icon: Smile, color: "bg-emotion-joy" },
    { name: "Nostalgia", icon: Heart, color: "bg-emotion-nostalgia" },
    { name: "Peace", icon: MapPin, color: "bg-emotion-peace" },
    { name: "Milestone", icon: Star, color: "bg-emotion-milestone" },
  ];

  // Filter memories
  const filteredMemories = memories.filter((memory) => {
    const matchesCategory = selectedCategory === "all" || memory.category === selectedCategory.toLowerCase();
    const matchesSearch = !searchQuery || 
      memory.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      memory.ai_tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-card border-b sticky top-0 z-50 shadow-soft">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Link to="/">
                <Button variant="ghost" size="sm" className="gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Home
                </Button>
              </Link>
              <h1 className="text-2xl font-bold">My Memory Vault</h1>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-secondary rounded-lg">
                <User className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">{user.email}</span>
              </div>
              <Button onClick={() => setShowUpload(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Memory</span>
              </Button>
              <Button variant="outline" size="icon" onClick={handleSignOut}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search memories by emotion, place, or moment..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("grid")}
              >
                <Grid3x3 className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("list")}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="all" className="w-full">
          {/* Category Tabs */}
          <TabsList className="mb-8 bg-secondary flex-wrap h-auto">
            {categories.map((cat) => (
              <TabsTrigger
                key={cat}
                value={cat.toLowerCase()}
                onClick={() => setSelectedCategory(cat.toLowerCase())}
              >
                {cat}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Emotion Filters */}
          <div className="flex flex-wrap gap-2 mb-8">
            <span className="text-sm font-medium text-muted-foreground mr-2">Filter by emotion:</span>
            {emotions.map((emotion) => (
              <Badge
                key={emotion.name}
                variant="outline"
                className="cursor-pointer hover:bg-accent transition-smooth gap-1"
              >
                <emotion.icon className="w-3 h-3" />
                {emotion.name}
              </Badge>
            ))}
          </div>

          {/* Memory Grid/List */}
          <TabsContent value={selectedCategory} className="mt-0">
            {isLoadingMemories ? (
              <div className="text-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading memories...</p>
              </div>
            ) : filteredMemories.length === 0 ? (
              <div className="text-center py-20 animate-fade-in">
                <Heart className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-xl font-semibold mb-2">
                  {memories.length === 0 ? "No memories yet" : "No matches found"}
                </h3>
                <p className="text-muted-foreground mb-6">
                  {memories.length === 0 
                    ? "Start preserving your precious moments"
                    : "Try adjusting your search or filters"}
                </p>
                {memories.length === 0 && (
                  <Button onClick={() => setShowUpload(true)} className="gap-2">
                    <Upload className="w-4 h-4" />
                    Upload Your First Memory
                  </Button>
                )}
              </div>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredMemories.map((memory) => (
                  <MemoryCard key={memory.id} memory={memory} onClick={setSelectedMemory}
/>

                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredMemories.map((memory) => (
                  <div
                    key={memory.id}
                    className="bg-card p-4 rounded-lg shadow-soft hover:shadow-medium transition-smooth flex items-center gap-4"
                  >
                    {memory.thumbnail_url && (
                      <img
                        src={memory.thumbnail_url}
                        alt={memory.title}
                        className="w-24 h-24 rounded-lg object-cover"
                      />
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{memory.title}</h3>
                        {memory.vault_locked && <Lock className="w-4 h-4 text-primary" />}
                      </div>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {memory.ai_tags?.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        {memory.memory_date && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(memory.memory_date).toLocaleDateString()}
                          </span>
                        )}
                        {memory.emotion && (
                          <Badge variant="outline" className="capitalize">
                            {memory.emotion}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <UploadMemory 
          onClose={() => setShowUpload(false)} 
          onSuccess={fetchMemories}
        />
      )}

      {/* AI Chat Bot */}
      <AIChatBot />
      {selectedMemory && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
    <div className="bg-card p-6 rounded-xl max-w-lg shadow-xl relative">

      <h2 className="text-2xl font-bold mb-4">{selectedMemory.title}</h2>

      {selectedMemory.thumbnail_url && (
        <img
          src={selectedMemory.thumbnail_url}
          alt={selectedMemory.title}
          className="rounded-lg mb-4 w-full"
        />
      )}

      <p><strong>Type:</strong> {selectedMemory.memory_type}</p>
      <p><strong>Date:</strong> {selectedMemory.memory_date}</p>
      <p><strong>Emotion:</strong> {selectedMemory.emotion}</p>
      <p><strong>Category:</strong> {selectedMemory.category}</p>

      <button
        className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-lg"
        onClick={() => setSelectedMemory(null)}
      >
        Close
      </button>

    </div>
  </div>
)}
    </div>
  );
};

export default Vault;
