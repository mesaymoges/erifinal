"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { X, Linkedin, Facebook, Instagram, Mail, Link2, Download } from "lucide-react";

type Story = {
  work_id: string;
  title: string | null;
  headline: string;
  dek: string | null;
  summary: string;
  pub_date: string;
  discipline: string;
  author_name: string | null;
  institution_name: string | null;
  read_url: string;
};

interface ArticleShareDialogProps {
  isOpen: boolean;
  onClose: () => void;
  story: Story;
  coverImageUrl: string;
}

export function ArticleShareDialog({ isOpen, onClose, story, coverImageUrl }: ArticleShareDialogProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  // ✅ FIXED: Use ethiopianresearchindex.org as the primary share URL
  const shareUrl = "https://ethiopianresearchindex.org";
  
  // ✅ FIXED: Include full brief text for sharing
  const shareText = `${story.headline}

${story.dek || story.summary.slice(0, 300)}

By ${story.author_name || "Ethiopian Researcher"} at ${story.institution_name || "Ethiopian Institution"}

Read more Ethiopian research stories at: ${shareUrl}`;

  const shareTextShort = `${story.headline}

By ${story.author_name || "Researcher"} at ${story.institution_name || "Institution"}

Discover more at: ${shareUrl}`;

  const handleLinkedInShare = () => {
    // ✅ FIXED: Guide users to download image first for LinkedIn
    handleDownloadImage();
    setTimeout(() => {
      const url = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(shareTextShort)}`;
      window.open(url, "_blank", "width=600,height=600");
    }, 500);
  };

  const handleFacebookShare = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareTextShort)}`;
    window.open(url, "_blank", "width=600,height=600");
  };

  const handleTwitterShare = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareTextShort)}`;
    window.open(url, "_blank", "width=600,height=600");
  };

  const handleEmailShare = () => {
    const subject = encodeURIComponent(`Ethiopian Research: ${story.headline}`);
    const body = encodeURIComponent(shareText);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      alert("Link copied to clipboard!");
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleNativeShare = async () => {
    if (!navigator.share) {
      alert("Web Share API not supported on this browser. Please use the platform-specific buttons below.");
      return;
    }

    try {
      await navigator.share({
        title: `Ethiopian Research: ${story.headline}`,
        text: story.dek || story.summary.slice(0, 200) + "...",
        url: shareUrl,
      });
    } catch (err: any) {
      if (err.name !== "AbortError") {
        console.error("Share failed:", err);
      }
    }
  };

  const handleDownloadImage = async () => {
    setIsGenerating(true);
    try {
      // Create canvas for social media image
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas not supported");

      // LinkedIn size (1200x1400)
      canvas.width = 1200;
      canvas.height = 1400;

      // Background gradient
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, "#0F9D58");
      gradient.addColorStop(0.5, "#F4B400");
      gradient.addColorStop(1, "#DB4437");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Load and draw cover image
      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = coverImageUrl;
      });

      // Draw cover image (top section)
      const imgHeight = 700;
      ctx.drawImage(img, 0, 0, canvas.width, imgHeight);

      // Dark overlay on image
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.fillRect(0, 0, canvas.width, imgHeight);

      // Content section background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, imgHeight, canvas.width, canvas.height - imgHeight);

      // Draw headline on image
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 56px Inter, Arial, sans-serif";
      ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
      ctx.shadowBlur = 20;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 4;

      const maxWidth = canvas.width - 100;
      const headline = story.headline;
      const words = headline.split(" ");
      let line = "";
      let y = imgHeight - 250;
      const lineHeight = 70;

      for (const word of words) {
        const testLine = line + word + " ";
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && line !== "") {
          ctx.fillText(line, 50, y);
          line = word + " ";
          y += lineHeight;
          if (y > imgHeight - 50) break;
        } else {
          line = testLine;
        }
      }
      if (line && y <= imgHeight - 50) {
        ctx.fillText(line, 50, y);
      }

      // Reset shadow
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;

      // Draw metadata on white section
      ctx.fillStyle = "#1E293B";
      ctx.font = "600 32px Inter, Arial, sans-serif";
      ctx.fillText(story.author_name || "Ethiopian Researcher", 50, imgHeight + 80);

      ctx.fillStyle = "#64748B";
      ctx.font = "500 28px Inter, Arial, sans-serif";
      ctx.fillText(story.institution_name || "Ethiopian Institution", 50, imgHeight + 130);

      // Discipline badge
      ctx.fillStyle = "#10B981";
      ctx.fillRect(50, imgHeight + 180, 300, 50);
      ctx.fillStyle = "#ffffff";
      ctx.font = "600 24px Inter, Arial, sans-serif";
      ctx.fillText(story.discipline.split("/")[0] || "Research", 60, imgHeight + 215);

      // ERI branding
      ctx.fillStyle = "#007B3E";
      ctx.font = "bold 36px Inter, Arial, sans-serif";
      ctx.fillText("Ethiopian Research Index", 50, canvas.height - 80);

      ctx.fillStyle = "#64748B";
      ctx.font = "500 24px Inter, Arial, sans-serif";
      ctx.fillText("ethiopianresearchindex.org", 50, canvas.height - 40);

      // Download
      const link = document.createElement("a");
      link.download = `eri-story-${story.work_id}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (err) {
      console.error("Failed to generate image:", err);
      alert("Failed to generate image. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <span className="text-2xl">🔗</span>
            Share This Story
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <p className="text-sm text-muted-foreground">
            Share Ethiopian research with your network
          </p>

          {/* Native Share (Mobile) */}
          {typeof navigator !== "undefined" && navigator.share && (
            <button
              onClick={handleNativeShare}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg border-2 border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 dark:border-slate-700 dark:hover:border-emerald-600 dark:hover:bg-emerald-950 transition-all group"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-blue-600 flex items-center justify-center text-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                  Share via...
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  Use your device's share menu
                </div>
              </div>
            </button>
          )}

          <div className="grid grid-cols-2 gap-3">
            {/* LinkedIn */}
            <button
              onClick={handleLinkedInShare}
              className="flex flex-col items-center justify-center gap-2 px-4 py-4 rounded-lg border-2 border-slate-200 hover:border-blue-600 hover:bg-blue-50 dark:border-slate-700 dark:hover:border-blue-500 dark:hover:bg-blue-950 transition-all group"
            >
              <div className="w-12 h-12 rounded-full bg-[#0A66C2] flex items-center justify-center">
                <Linkedin className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-sm">LinkedIn</span>
            </button>

            {/* Facebook */}
            <button
              onClick={handleFacebookShare}
              className="flex flex-col items-center justify-center gap-2 px-4 py-4 rounded-lg border-2 border-slate-200 hover:border-blue-500 hover:bg-blue-50 dark:border-slate-700 dark:hover:border-blue-400 dark:hover:bg-blue-950 transition-all group"
            >
              <div className="w-12 h-12 rounded-full bg-[#1877F2] flex items-center justify-center">
                <Facebook className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-sm">Facebook</span>
            </button>

            {/* Twitter/X */}
            <button
              onClick={handleTwitterShare}
              className="flex flex-col items-center justify-center gap-2 px-4 py-4 rounded-lg border-2 border-slate-200 hover:border-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:hover:border-slate-500 dark:hover:bg-slate-800 transition-all group"
            >
              <div className="w-12 h-12 rounded-full bg-[#000000] dark:bg-white flex items-center justify-center">
                <svg className="w-5 h-5 text-white dark:text-black" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </div>
              <span className="font-semibold text-sm">X / Twitter</span>
            </button>

            {/* Email */}
            <button
              onClick={handleEmailShare}
              className="flex flex-col items-center justify-center gap-2 px-4 py-4 rounded-lg border-2 border-slate-200 hover:border-red-500 hover:bg-red-50 dark:border-slate-700 dark:hover:border-red-400 dark:hover:bg-red-950 transition-all group"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                <Mail className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-sm">Email</span>
            </button>
          </div>

          {/* Additional Options */}
          <div className="pt-2 space-y-2 border-t">
            <button
              onClick={handleCopyLink}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:hover:border-slate-600 dark:hover:bg-slate-800 transition-all text-sm font-medium"
            >
              <Link2 className="w-4 h-4" />
              Copy Link
            </button>

            <button
              onClick={handleDownloadImage}
              disabled={isGenerating}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-emerald-600 to-blue-600 text-white font-semibold hover:from-emerald-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm"
            >
              <Download className="w-4 h-4" />
              {isGenerating ? "Generating..." : "Download Social Image"}
            </button>
          </div>

          <p className="text-xs text-center text-slate-500 dark:text-slate-400 pt-2">
            💡 For LinkedIn: Image downloads automatically. Upload it when creating your post for best results!
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}