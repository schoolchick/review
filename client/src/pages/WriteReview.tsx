import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Star, Upload, ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const PARENT_IDENTITIES = [
  { value: "current_student_parent", label: "就讀家長" },
  { value: "open_day_visitor", label: "曾參加開放日" },
  { value: "interview_visitor", label: "曾參加面試" },
  { value: "other", label: "其他" },
];

export default function WriteReview() {
  const { id } = useParams<{ id: string }>();
  const schoolId = parseInt(id || "0");
  const [, navigate] = useLocation();
  const { user } = useAuth();

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [parentIdentity, setParentIdentity] = useState("current_student_parent");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: school } = trpc.schools.getById.useQuery(schoolId);
  const createReviewMutation = trpc.reviews.create.useMutation();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setImages(prev => [...prev, ...newFiles].slice(0, 5)); // Max 5 images
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!rating) {
      toast.error("請選擇評分");
      return;
    }

    if (!content.trim()) {
      toast.error("請輸入評語內容");
      return;
    }

    setIsSubmitting(true);

    try {
      // Upload images if any
      let imageUrls: string[] = [];
      if (images.length > 0) {
        // For now, we'll use placeholder URLs. In production, upload to S3
        imageUrls = images.map((_, idx) => `https://via.placeholder.com/300?text=Image+${idx + 1}`);
      }

      await createReviewMutation.mutateAsync({
        schoolId,
        parentIdentity: parentIdentity as any,
        rating,
        title: title || undefined,
        content,
        imageUrls: imageUrls.length > 0 ? imageUrls : undefined,
      });

      toast.success("評語已提交！您獲得了 10 積分");
      navigate(`/schools/${schoolId}`);
    } catch (error: any) {
      toast.error(error.message || "提交評語失敗，請重試");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!school) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin">
          <div className="w-12 h-12 border-4 border-border border-t-primary rounded-full"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container py-6">
          <button
            onClick={() => navigate(`/schools/${schoolId}`)}
            className="inline-flex items-center gap-2 text-primary hover:text-accent mb-4"
          >
            <ArrowLeft size={18} />
            返回學校詳情
          </button>
          <h1 className="serif-heading text-4xl">為 {school.name} 撰寫評語</h1>
          <p className="text-muted mt-2">分享您的親身經歷，幫助其他家長做出最好的決定</p>
        </div>
      </div>

      <div className="container px-4 md:px-6 py-4 md:py-8">
        <div className="max-w-2xl mx-auto">
          <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
            {/* Parent Identity */}
            <div className="elegant-card p-4 md:p-6">
              <h2 className="serif-heading text-lg mb-4">您的身份</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
                {PARENT_IDENTITIES.map(identity => (
                  <button
                    key={identity.value}
                    type="button"
                    onClick={() => setParentIdentity(identity.value)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      parentIdentity === identity.value
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary"
                    }`}
                  >
                    <span className="text-sm font-medium">{identity.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Rating */}
            <div className="elegant-card p-4 md:p-6">
              <h2 className="serif-heading text-lg mb-4">評分</h2>
              <div className="flex gap-1 md:gap-2 mb-2 flex-wrap">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      size={32}
                      className={`${
                        star <= (hoverRating || rating)
                          ? "text-accent fill-accent"
                          : "text-border"
                      } sm:w-10 sm:h-10`}
                    />
                  </button>
                ))}
              </div>
              <p className="text-sm text-muted">
                {rating > 0 ? `您的評分：${rating} 星` : "請點擊選擇評分"}
              </p>
            </div>

            {/* Title */}
            <div className="elegant-card p-4 md:p-6">
              <label className="block text-sm font-medium mb-2">標題（可選）</label>
              <input
                type="text"
                placeholder="例如：優秀的教學質量和友善的校園環境"
                className="elegant-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={100}
              />
              <p className="text-xs text-muted mt-1">{title.length}/100</p>
            </div>

            {/* Content */}
            <div className="elegant-card p-4 md:p-6">
              <label className="block text-sm font-medium mb-2">評語內容</label>
              <textarea
                placeholder="分享您的親身經歷...例如教學方法、校園設施、師生互動、課程安排等"
                className="elegant-input min-h-40 resize-none"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                maxLength={2000}
              />
              <p className="text-xs text-muted mt-1">{content.length}/2000</p>
            </div>

            {/* Images */}
            <div className="elegant-card p-6">
              <h2 className="serif-heading text-lg mb-4">上載相片（可選）</h2>
              <p className="text-sm text-muted mb-4">最多上載 5 張相片，幫助其他家長更好地了解學校</p>

              {/* Image Upload Area */}
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer group">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-upload"
                />
                <label htmlFor="image-upload" className="cursor-pointer">
                  <Upload size={32} className="mx-auto text-muted group-hover:text-primary mb-2" />
                  <p className="font-medium mb-1">點擊上載或拖拽相片</p>
                  <p className="text-xs text-muted">支援 JPG、PNG 等格式</p>
                </label>
              </div>

              {/* Image Preview */}
              {images.length > 0 && (
                <div className="mt-6">
                  <p className="text-sm font-medium mb-3">已選擇 {images.length} 張相片</p>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {images.map((file, idx) => (
                      <div key={idx} className="relative group">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`Preview ${idx + 1}`}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-6 py-2.5 rounded-lg font-medium bg-primary text-primary-foreground hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    提交中...
                  </>
                ) : (
                  "提交評語"
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate(`/schools/${schoolId}`)}
                className="flex-1 px-6 py-2.5 rounded-lg font-medium border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all"
              >
                取消
              </button>
            </div>

            {/* Info */}
            <div className="elegant-card p-4 bg-secondary/5 border-secondary">
              <p className="text-sm">
                ✨ <strong>提交評語後，您將獲得 10 積分</strong>，可用於兌換精選禮物！
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
