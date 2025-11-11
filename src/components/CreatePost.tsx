"use client";

import { useUser } from "@clerk/nextjs";
import { useState } from "react";
import { Card, CardContent } from "./ui/card";
import { Avatar, AvatarImage } from "./ui/avatar";
import { Textarea } from "./ui/textarea";
import { ImageIcon, Loader2Icon, Rocket, SendIcon, Upload } from "lucide-react";
import { Button } from "./ui/button";
import { createPost } from "@/actions/post.action";
import toast from "react-hot-toast";
import ImageUpload from "./ImageUpload";

function CreatePost({ onPostCreated }: { onPostCreated?: () => void }) {
  const { user } = useUser();
  const [content, setContent] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [isPosting, setIsPosting] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim() && images.length === 0) return;

    setIsPosting(true);
    try {
      const result = await createPost(content, images);
      if (result?.success) {
        // reset the form
        setContent("");
        setImages([]);
        setShowImageUpload(false);

        toast.success("Post created successfully");
        if (onPostCreated) onPostCreated(); // <-- trigger refresh
      }
    } catch (error) {
      console.error("Failed to create post:", error);
      toast.error("Failed to create post");
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <>
      {/* 🔄 Preload UploadThing silently */}
      <div className="hidden">
        <ImageUpload endpoint="postImage" value={[]} onChange={() => {}} />
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="flex space-x-4">
              <Avatar className="w-10 h-10">
                <AvatarImage src={user?.imageUrl || "/avatar.png"} />
              </Avatar>
              <Textarea
                placeholder="What’s happening on kampus?"
                className="min-h-[100px] resize-none border-none focus-visible:ring-0 p-0 text-base"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                disabled={isPosting}
              />
            </div>

            {(showImageUpload || images.length > 0) && (
              <div className="border rounded-lg p-4">
                  <ImageUpload
                    endpoint="postImage"
                    value={images}
                    onChange={(urls) => {
                      setImages(urls);
                      if (!urls || urls.length === 0) setShowImageUpload(false);
                    }}
                  />
                </div>
            )}

            <div className="flex items-center justify-between border-t pt-4">
              <div className="flex space-x-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-primary"
                  onClick={() => setShowImageUpload(!showImageUpload)}
                  disabled={isPosting}
                >
                  <ImageIcon className="w-10 h-10" />
                </Button>
              </div>
              <Button
                className="flex items-center"
                onClick={handleSubmit}
                disabled={(!content.trim() && images.length === 0) || isPosting}
              >
                {isPosting ? (
                  <>
                    <Loader2Icon className="size-4 mr-2 animate-spin" />
                    Posting...
                  </>
                ) : (
                  <>
                    <Rocket className="size-4 mr-2" />
                    Post
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
export default CreatePost;
