import { Badge } from "@/components/ui/badge";
import { Heart, MapPin, Calendar, Lock } from "lucide-react";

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

interface MemoryCardProps {
  memory: Memory;
  onClick: (memory: Memory) => void;
}
const emotionColors: Record<string, string> = {
  joy: "bg-emotion-joy text-foreground",
  nostalgia: "bg-emotion-nostalgia text-foreground",
  peace: "bg-emotion-peace text-foreground",
  milestone: "bg-emotion-milestone text-foreground",
  love: "bg-emotion-joy text-foreground",
  adventure: "bg-emotion-peace text-foreground",
};

const MemoryCard = ({ memory, onClick }: MemoryCardProps) => {
  return (
    <div className="memory-card group animate-scale-in">
      {/* Thumbnail */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        {memory.thumbnail_url ? (
          <img
            src={memory.thumbnail_url}
            alt={memory.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Heart className="w-16 h-16 text-muted-foreground opacity-20" />
          </div>
        )}
        
        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="flex flex-wrap gap-1">
              {memory.ai_tags?.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs bg-background/80 backdrop-blur-sm">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {/* Lock indicator */}
        {memory.vault_locked && (
          <div className="absolute top-2 right-2 bg-background/90 backdrop-blur-sm p-2 rounded-lg shadow-medium">
            <Lock className="w-4 h-4 text-primary" />
          </div>
        )}

        {/* Emotion indicator */}
        {memory.emotion && (
          <div className={`absolute top-2 left-2 ${emotionColors[memory.emotion]} px-2 py-1 rounded-full text-xs font-medium shadow-medium backdrop-blur-sm`}>
            {memory.emotion}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-lg mb-2 line-clamp-1">{memory.title}</h3>
        
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          {memory.memory_date && (
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {new Date(memory.memory_date).toLocaleDateString()}
            </span>
          )}
          <Badge variant="outline" className="text-xs capitalize">
            {memory.category}
          </Badge>
        </div>
      </div>

      {/* Action Overlay */}
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-primary/10 backdrop-blur-sm">
        <button
       onClick={() => onClick(memory)}
       className="px-4 py-2 bg-primary text-primary-foreground rounded-lg shadow-strong hover:scale-105 transition-transform">
          View Memory
        </button>
      </div>
    </div>
  );
};

export default MemoryCard;
