/**
 * Rating & Review System
 * نظام التقييم والمراجعات للمحامين
 */

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Star,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  CheckCircle2,
  User,
  Calendar,
} from "lucide-react";

interface Review {
  id: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar?: string;
  lawyerId: string;
  rating: number; // 1-5
  title?: string;
  content: string;
  consultationType?: string;
  isVerified: boolean;
  isAnonymous: boolean;
  helpfulCount: number;
  notHelpfulCount: number;
  userVote?: 'helpful' | 'not_helpful';
  response?: string;
  respondedAt?: string;
  createdAt: string;
}

const mockReviews: Review[] = [
  {
    id: "review-1",
    reviewerId: "client-1",
    reviewerName: "محمد أحمد سالم",
    lawyerId: "lawyer-1",
    rating: 5,
    title: "محامي ممتاز ومحترف",
    content: "تعاملت مع الأستاذ أحمد في قضية تجارية معقدة وكان محترفاً جداً. شرح لي كل التفاصيل بوضوح وأعطاني نصائح قيمة ساعدتني كثيراً. أنصح به بشدة لأي شخص يحتاج استشارة قانونية.",
    consultationType: "استشارة تجارية",
    isVerified: true,
    isAnonymous: false,
    helpfulCount: 24,
    notHelpfulCount: 1,
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
    response: "شكراً جزيلاً على ثقتك وتقييمك الإيجابي. كان شرفاً مساعدتك.",
    respondedAt: new Date(Date.now() - 6 * 86400000).toISOString(),
  },
  {
    id: "review-2",
    reviewerId: "client-2",
    reviewerName: "سارة محمود حسن",
    lawyerId: "lawyer-1",
    rating: 5,
    content: "خدمة ممتازة وسريعة. الرد كان فوري والمعلومات دقيقة ومفيدة.",
    consultationType: "استشارة عقارية",
    isVerified: true,
    isAnonymous: false,
    helpfulCount: 18,
    notHelpfulCount: 0,
    createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
  },
  {
    id: "review-3",
    reviewerId: "client-3",
    reviewerName: "عمرو خالد إبراهيم",
    lawyerId: "lawyer-1",
    rating: 4,
    title: "جيد بشكل عام",
    content: "المحامي كفء وملم بالقوانين، لكن أحياناً يستغرق وقتاً في الرد. أنصح بحجز موعد مسبق.",
    consultationType: "مراجعة عقد",
    isVerified: true,
    isAnonymous: false,
    helpfulCount: 12,
    notHelpfulCount: 3,
    createdAt: new Date(Date.now() - 21 * 86400000).toISOString(),
  },
  {
    id: "review-4",
    reviewerId: "client-4",
    reviewerName: "مستخدم مجهول",
    lawyerId: "lawyer-1",
    rating: 5,
    content: "تجربة رائعة! تم حل مشكلتي بسرعة واحترافية عالية.",
    consultationType: "استشارة أسرة",
    isVerified: false,
    isAnonymous: true,
    helpfulCount: 8,
    notHelpfulCount: 0,
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
];

interface RatingSystemProps {
  lawyerId: string;
  lawyerName: string;
  averageRating: number;
  totalReviews: number;
  onReviewSubmit?: (review: Omit<Review, 'id' | 'createdAt' | 'helpfulCount' | 'notHelpfulCount'>) => void;
}

export function RatingSystem({ 
  lawyerId, 
  lawyerName, 
  averageRating, 
  totalReviews,
  onReviewSubmit 
}: RatingSystemProps) {
  const [reviews, setReviews] = useState<Review[]>(mockReviews);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [selectedRating, setSelectedRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewContent, setReviewContent] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitReview = async () => {
    if (selectedRating === 0 || !reviewContent.trim()) return;

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newReview: Review = {
      id: `review-${Date.now()}`,
      reviewerId: "current-user",
      reviewerName: isAnonymous ? "مستخدم مجهول" : "أنت",
      lawyerId,
      rating: selectedRating,
      title: reviewTitle || undefined,
      content: reviewContent,
      isVerified: true,
      isAnonymous,
      helpfulCount: 0,
      notHelpfulCount: 0,
      createdAt: new Date().toISOString(),
    };

    setReviews(prev => [newReview, ...prev]);
    
    if (onReviewSubmit) {
      onReviewSubmit(newReview);
    }

    // Reset form
    setSelectedRating(0);
    setReviewTitle("");
    setReviewContent("");
    setIsAnonymous(false);
    setIsReviewDialogOpen(false);
    setIsSubmitting(false);
  };

  const handleVote = (reviewId: string, vote: 'helpful' | 'not_helpful') => {
    setReviews(prev =>
      prev.map(r => {
        if (r.id !== reviewId) return r;
        
        // Toggle vote
        if (r.userVote === vote) {
          return {
            ...r,
            userVote: undefined,
            helpfulCount: vote === 'helpful' ? r.helpfulCount - 1 : r.helpfulCount,
            notHelpfulCount: vote === 'not_helpful' ? r.notHelpfulCount - 1 : r.notHelpfulCount,
          };
        }
        
        // Change vote or add new
        const previousVote = r.userVote;
        return {
          ...r,
          userVote: vote,
          helpfulCount: vote === 'helpful' 
            ? r.helpfulCount + (previousVote === 'not_helpful' ? -1 : 0)
            : r.helpfulCount - (previousVote === 'helpful' ? 1 : 0),
          notHelpfulCount: vote === 'not_helpful'
            ? r.notHelpfulCount + (previousVote === 'helpful' ? -1 : 0)
            : r.notHelpfulCount - (previousVote === 'not_helpful' ? 1 : 0),
        };
      })
    );
  };

  // Calculate rating distribution
  const ratingDistribution = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
    percentage: Math.round((reviews.filter(r => r.rating === star).length / reviews.length) * 100),
  }));

  return (
    <div className="space-y-6">
      {/* Rating Summary */}
      <div className="flex flex-col md:flex-row gap-6 p-6 bg-muted/50 rounded-xl">
        {/* Average Rating */}
        <div className="text-center md:text-right space-y-2">
          <div className="text-5xl font-bold text-zameel-navy">{averageRating}</div>
          <StarRating value={Math.round(averageRating)} size="lg" />
          <p className="text-sm text-muted-foreground">{totalReviews} تقييم</p>
        </div>

        {/* Rating Distribution */}
        <div className="flex-1 space-y-2">
          {ratingDistribution.map(({ star, count, percentage }) => (
            <div key={star} className="flex items-center gap-2">
              <span className="text-sm w-12">{star} نجمة</span>
              <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-zameel-gold to-amber-400 rounded-full transition-all"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="text-sm text-muted-foreground w-8">{count}</span>
            </div>
          ))}
        </div>

        {/* Write Review Button */}
        <div className="self-center">
          <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Star className="h-4 w-4" />
                اكتب تقييمك
              </Button>
            </DialogTrigger>
            
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>قيم تجربتك مع {lawyerName}</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4 pt-4">
                {/* Star Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">التقييم العام *</label>
                  <div className="flex gap-1 justify-center md:justify-start">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setSelectedRating(star)}
                        onMouseEnter={() => setHoveredRating(star)}
                        onMouseLeave={() => setHoveredRating(0)}
                        className="p-1 transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-10 h-10 transition-colors ${
                            star <= (hoveredRating || selectedRating)
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-center text-muted-foreground">
                    {selectedRating > 0 && ['سيئ', 'ضعيف', 'متوسط', 'جيد', 'ممتاز'][selectedRating - 1]}
                  </p>
                </div>

                {/* Title */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">عنوان التقييم (اختياري)</label>
                  <input
                    type="text"
                    placeholder="لخص تجربتك في جملة واحدة..."
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    maxLength={100}
                  />
                </div>

                {/* Content */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">تفاصيل التقييم *</label>
                  <Textarea
                    placeholder="شارك تفاصيل تجربتك مع هذا المحامي..."
                    value={reviewContent}
                    onChange={(e) => setReviewContent(e.target.value)}
                    rows={4}
                    maxLength={1000}
                  />
                  <p className="text-xs text-muted-foreground text-left">
                    {reviewContent.length}/1000
                  </p>
                </div>

                {/* Anonymous Option */}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded border-input"
                  />
                  <span className="text-sm">نشر كمجهول</span>
                </label>

                {/* Submit Button */}
                <Button
                  onClick={handleSubmitReview}
                  disabled={!selectedRating || !reviewContent.trim() || isSubmitting}
                  className="w-full bg-zameel-teal hover:bg-zameel-teal/90"
                >
                  {isSubmitting ? 'جاري الإرسال...' : 'نشر التقييم'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        <h3 className="font-semibold text-lg">آخر التقييمات ({reviews.length})</h3>
        
        {reviews.map((review) => (
          <div key={review.id} className="border rounded-lg p-4 space-y-3">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-medium">
                  {review.reviewerName.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{review.reviewerName}</span>
                    {review.isVerified && (
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    {new Date(review.createdAt).toLocaleDateString('ar-EG')}
                    {review.consultationType && ` • ${review.consultationType}`}
                  </div>
                </div>
              </div>
              
              <StarRating value={review.rating} size="sm" />
            </div>

            {/* Title */}
            {review.title && (
              <h4 className="font-semibold text-sm">{review.title}</h4>
            )}

            {/* Content */}
            <p className="text-sm text-muted-foreground leading-relaxed">
              {review.content}
            </p>

            {/* Response */}
            {review.response && (
              <div className="bg-primary/5 rounded-lg p-3 space-y-1">
                <p className="text-xs font-medium text-primary">رد المحامي:</p>
                <p className="text-sm">{review.response}</p>
                {review.respondedAt && (
                  <p className="text-[10px] text-muted-foreground">
                    {new Date(review.respondedAt).toLocaleDateString('ar-EG')}
                  </p>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-2 border-t">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleVote(review.id, 'helpful')}
                  className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors ${
                    review.userVote === 'helpful'
                      ? 'bg-green-100 text-green-700'
                      : 'hover:bg-muted text-muted-foreground'
                  }`}
                >
                  <ThumbsUp className="h-3 w-3" />
                  مفيد ({review.helpfulCount})
                </button>
                <button
                  onClick={() => handleVote(review.id, 'not_helpful')}
                  className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors ${
                    review.userVote === 'not_helpful'
                      ? 'bg-red-100 text-red-700'
                      : 'hover:bg-muted text-muted-foreground'
                  }`}
                >
                  <ThumbsDown className="h-3 w-3" />
                  غير مفيد ({review.notHelpfulCount})
                </button>
              </div>
              
              <Button variant="ghost" size="sm" className="gap-1 text-xs">
                <MessageSquare className="h-3 w-3" />
                رد
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Star Rating Component
function StarRating({ value, size = 'md' }: { value: number; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-7 h-7',
  };

  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${sizeClasses[size]} ${
            star <= value
              ? 'fill-amber-400 text-amber-400'
              : 'text-gray-300'
          }`}
        />
      ))}
    </div>
  );
}

export { StarRating };
