import { useParams } from "react-router";
import Header from "../components/Header";
import ReviewContent from "../components/ReviewContent";
import { useCompanyReviews } from "../hooks/useCompanyReviews";
import { useEffect, useState } from "react";
import { useDebounceValue } from "usehooks-ts";

export default function CompanyReviewPage() {
  const { slug } = useParams();

  const [search, setSearch] = useState("");

  const [position, setPosition] = useState("");

  const [rating, setRating] = useState<"4-5" | "3-4" | "2-3" | "1-2" | "">("");

  const [debouncedSearch] = useDebounceValue(search, 700);

  const [page, setPage] = useState(1);
  const [take] = useState(3);

  const handleReset = () => {
    setSearch("");
    setPosition("");
    setRating("");
    setPage(1);
  };

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, position, rating]);

  const { data, isPending, isError, error } = useCompanyReviews(slug ?? "", {
    page,
    take,
    search: debouncedSearch,
    position: position || undefined,
    rating: rating || undefined,
  });

  if (isPending) {
    return <div>Loading company reviews...</div>;
  }

  if (isError) {
    return <div>Error: {error.message}</div>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header company={data.company} summary={data.summary} />
      <ReviewContent
        summary={data.summary}
        reviews={data.reviews}
        company={data.company}
        positions={data.positions}
        search={search}
        onSearchChange={setSearch}
        position={position}
        onPositionChange={setPosition}
        onReset={handleReset}
        rating={rating}
        onRatingChange={setRating}
        pagination={data.pagination}
        onPageChange={setPage}
      />
    </div>
  );
}
