import Link from "next/link";
import { Repeat2 } from "lucide-react";
import { StarDisplay } from "@/components/reviews/StarRating";
import Avatar from "@/components/ui/Avatar";
import LikeButton from "@/components/reviews/LikeButton";
import TiltPoster from "@/components/ui/TiltPoster";

export interface ReviewCardData {
  id: string;
  rating: number;
  body: string;
  containsSpoilers: boolean;
  rewatch: boolean;
  createdAt: Date;
  user: { name: string; username: string; image?: string | null };
  movieTitle: string;
  movieYear?: string | null;
  moviePoster?: string | null;
  imdbId: string;
  likes: { id: string }[];
  _count: { likes: number };
}

export function ReviewCard({ review, showMovie }: { review: ReviewCardData; showMovie?: boolean }) {
  return (
    <article className="flex gap-5 rounded-xl border border-line bg-reel p-5 transition-colors hover:border-line-strong">
      {showMovie && (
        <Link href={`/movie/${review.imdbId}`} tabIndex={-1} aria-hidden className="w-20 shrink-0 sm:w-24">
          <TiltPoster poster={review.moviePoster} title={review.movieTitle} />
        </Link>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        {showMovie && (
          <Link href={`/movie/${review.imdbId}`} className="mb-2 text-lg font-semibold leading-snug text-bone transition-colors hover:text-accent-soft">
            {review.movieTitle} {review.movieYear && <span className="text-sm font-normal text-smoke">{review.movieYear}</span>}
          </Link>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <Link href={`/profile/${review.user.username}`} className="flex items-center gap-2 text-sm font-medium text-bone transition-colors hover:text-accent-soft">
            <Avatar user={review.user} className="h-7 w-7 text-xs" />
            {review.user.name}
          </Link>
          <StarDisplay rating={review.rating} />
          {review.rewatch && <span className="inline-flex items-center gap-1 text-xs text-smoke"><Repeat2 size={14} aria-hidden /> Rewatch</span>}
        </div>

        {review.body &&
          (review.containsSpoilers ? (
            <details className="mt-3 text-sm leading-relaxed text-smoke">
              <summary className="cursor-pointer text-bone">Contains spoilers. Show review</summary>
              <p className="mt-2 whitespace-pre-wrap break-words">{review.body}</p>
            </details>
          ) : (
            <p className={`mt-3 max-w-[70ch] whitespace-pre-wrap break-words text-sm leading-relaxed text-bone/85 ${showMovie ? "line-clamp-5" : ""}`}>{review.body}</p>
          ))}

        <div className="mt-auto flex items-center gap-3 pt-2">
          <LikeButton reviewId={review.id} count={review._count.likes} liked={review.likes.length > 0} />
          <time dateTime={review.createdAt.toISOString()} className="text-xs text-ash">
            {review.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
          </time>
        </div>
      </div>
    </article>
  );
}
