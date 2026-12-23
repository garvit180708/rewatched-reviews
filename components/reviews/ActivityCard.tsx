import Link from "next/link";
import { Repeat2, Text } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { StarDisplay } from "@/components/reviews/StarRating";
import TiltPoster from "@/components/ui/TiltPoster";
import type { ReviewCardData } from "@/components/reviews/ReviewCard";

/** One recent log: the poster, who watched it and what they gave it. */
export default function ActivityCard({ review }: { review: ReviewCardData }) {
  return (
    <div>
      <Link href={`/movie/${review.imdbId}`} aria-label={review.movieTitle} className="block rounded-lg">
        <TiltPoster poster={review.moviePoster} title={review.movieTitle}>
          <span className="absolute -bottom-3 left-2 rounded-full ring-4 ring-void [transform:translateZ(30px)]">
            <Avatar user={review.user} className="h-9 w-9 text-sm" />
          </span>
        </TiltPoster>
      </Link>
      <Link href={`/profile/${review.user.username}`} className="mt-5 block truncate text-sm font-medium text-bone transition-colors hover:text-accent-soft">
        {review.user.name}
      </Link>
      <div className="mt-1 flex items-center gap-1.5 text-smoke">
        <StarDisplay rating={review.rating} size={14} />
        {review.rewatch && <Repeat2 size={14} aria-label="Rewatch" />}
        {review.body && <Text size={14} aria-label="Has a review" />}
      </div>
    </div>
  );
}
