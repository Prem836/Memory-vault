import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload, X, Image as ImageIcon, Video, FileText, Sparkles, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import VaultPinDialog from "./VaultPinDialog";

interface UploadMemoryProps {
  onClose: () => void;
  onSuccess?: () => void;
}

const UploadMemory = ({ onClose, onSuccess }: UploadMemoryProps) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [memoryDate, setMemoryDate] = useState("");
  const [location, setLocation] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [currentTag, setCurrentTag] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [useAIAnalysis, setUseAIAnalysis] = useState(true);
  const [vaultLocked, setVaultLocked] = useState(false);
  const [vaultPin, setVaultPin] = useState("");
  const [showPinDialog, setShowPinDialog] = useState(false);
  const { toast } = useToast();

  const categories = ["family", "friends", "travel", "milestones", "legacy", "events", "personal"];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedFiles(Array.from(e.target.files));
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
  };

  const addTag = () => {
    if (currentTag.trim() && !tags.includes(currentTag.trim().toLowerCase())) {
      setTags([...tags, currentTag.trim().toLowerCase()]);
      setCurrentTag("");
    }
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleVaultPin = (pin: string) => {
    setVaultPin(pin);
    setVaultLocked(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !category) {
      toast({
        title: "Missing fields",
        description: "Please fill in title and category",
        variant: "destructive",
      });
      return;
    }

    if (vaultLocked && !vaultPin) {
      setShowPinDialog(true);
      return;
    }

    setIsUploading(true);

    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error("Not authenticated");

      let aiAnalysis = null;

      // Get AI analysis if enabled
      if (useAIAnalysis) {
        try {
          const ANALYZE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-memory`;
          const response = await fetch(ANALYZE_URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
            },
            body: JSON.stringify({
              title,
              description,
            }),
          });

          if (response.ok) {
            aiAnalysis = await response.json();
            console.log("AI Analysis:", aiAnalysis);
          }
        } catch (error) {
          console.error("AI analysis failed:", error);
          // Continue without AI analysis
        }
      }

      // Upload file to storage if present
      let fileUrl = null;
      let thumbnailUrl = null;

      if (selectedFiles.length > 0) {
        const file = selectedFiles[0];
        const fileExt = file.name.split(".").pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("memories")
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from("memories")
          .getPublicUrl(fileName);

        fileUrl = publicUrl;
        thumbnailUrl = publicUrl;
      }

      // Determine memory type from file
      let memoryType = "text";
      if (selectedFiles.length > 0) {
        const file = selectedFiles[0];
        if (file.type.startsWith("image/")) memoryType = "photo";
        else if (file.type.startsWith("video/")) memoryType = "video";
        else if (file.type.startsWith("audio/")) memoryType = "audio";
        else memoryType = "document";
      }

      // Combine user tags with AI tags
      const allTags = aiAnalysis ? 
        [...new Set([...tags, ...(aiAnalysis.tags || [])])] : 
        tags;

      // Insert memory into database
      const { error: insertError } = await supabase.from("memories").insert({
        user_id: user.id,
        title,
        description,
        memory_type: memoryType,
        file_url: fileUrl,
        thumbnail_url: thumbnailUrl,
        emotion: aiAnalysis?.emotion || null,
        category,
        memory_date: memoryDate || null,
        location: location || null,
        vault_locked: vaultLocked,
        vault_pin: vaultLocked ? vaultPin : null,
        ai_tags: allTags.length > 0 ? allTags : null,
        ai_summary: aiAnalysis?.summary || null,
      });

      if (insertError) throw insertError;

      toast({
        title: "Memory preserved! ✨",
        description: useAIAnalysis 
          ? "Your memory has been saved and analyzed by AI"
          : "Your memory has been saved successfully",
      });

      onSuccess?.();
      onClose();
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Failed to upload memory",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <Dialog open={true} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">Preserve a New Memory</DialogTitle>
            <DialogDescription>
              Upload photos, videos, or documents. Enable AI to auto-detect emotions and tags.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* File Upload Area */}
            <div className="space-y-2">
              <Label>Files (Optional)</Label>
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition-smooth cursor-pointer">
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm font-medium mb-1">Click to upload or drag and drop</p>
                  <p className="text-xs text-muted-foreground">
                    Photos, videos, documents (max 20MB each)
                  </p>
                </label>
              </div>

              {/* Selected Files */}
              {selectedFiles.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {selectedFiles.map((file, index) => (
                    <div
                      key={index}
                      className="relative bg-secondary rounded-lg p-3 flex items-center gap-2"
                    >
                      {file.type.startsWith("image/") ? (
                        <ImageIcon className="w-5 h-5 text-primary" />
                      ) : file.type.startsWith("video/") ? (
                        <Video className="w-5 h-5 text-primary" />
                      ) : (
                        <FileText className="w-5 h-5 text-primary" />
                      )}
                      <span className="text-sm flex-1 truncate">{file.name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => removeFile(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Memory Title *</Label>
              <Input
                id="title"
                placeholder="Give your memory a meaningful name..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                maxLength={200}
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Tell the story behind this memory..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                maxLength={2000}
              />
            </div>

            {/* Category and Date */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Memory Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={memoryDate}
                  onChange={(e) => setMemoryDate(e.target.value)}
                />
              </div>
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location">Location (Optional)</Label>
              <Input
                id="location"
                placeholder="Where did this happen?"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                maxLength={200}
              />
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <div className="flex gap-2">
                <Input
                  id="tags"
                  placeholder="Add a tag..."
                  value={currentTag}
                  onChange={(e) => setCurrentTag(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                  maxLength={50}
                />
                <Button type="button" onClick={addTag} variant="secondary">
                  Add
                </Button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="gap-1">
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* AI Analysis Toggle */}
            <div className="flex items-center space-x-2 p-4 bg-secondary rounded-lg">
              <Checkbox
                id="ai-analysis"
                checked={useAIAnalysis}
                onCheckedChange={(checked) => setUseAIAnalysis(checked as boolean)}
              />
              <div className="flex-1">
                <label
                  htmlFor="ai-analysis"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-primary" />
                  Enable AI Analysis
                </label>
                <p className="text-xs text-muted-foreground mt-1">
                  Auto-detect emotions and generate smart tags
                </p>
              </div>
            </div>

            {/* Vault Lock Toggle */}
            <div className="flex items-center space-x-2 p-4 bg-accent rounded-lg">
              <Checkbox
                id="vault-lock"
                checked={vaultLocked}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setShowPinDialog(true);
                  } else {
                    setVaultLocked(false);
                    setVaultPin("");
                  }
                }}
              />
              <div className="flex-1">
                <label
                  htmlFor="vault-lock"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-2"
                >
                  <Lock className="w-4 h-4 text-primary" />
                  Lock in Private Vault
                </label>
                <p className="text-xs text-muted-foreground mt-1">
                  Protect this memory with a PIN
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button type="submit" className="flex-1 gap-2" disabled={isUploading}>
                {isUploading ? (
                  <>Uploading...</>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Preserve Memory
                  </>
                )}
              </Button>
              <Button type="button" variant="outline" onClick={onClose} disabled={isUploading}>
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <VaultPinDialog
        open={showPinDialog}
        onClose={() => setShowPinDialog(false)}
        mode="set"
        onSuccess={handleVaultPin}
      />
    </>
  );
};

export default UploadMemory;
