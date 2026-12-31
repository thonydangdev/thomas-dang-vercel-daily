export default function ArticleLoading() {
  return (
    <div
      role="status"
      aria-label="Loading article"
      className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14"
    >
      <div className="skeleton h-5 w-28" />
      <div className="skeleton mt-3 h-20 sm:h-24" />
      <div className="skeleton mt-5 h-6 w-1/2" />
      <div className="skeleton my-8 aspect-video" />
      <div className="space-y-3">
        <div className="skeleton h-5" />
        <div className="skeleton h-5" />
        <div className="skeleton h-5 w-2/3" />
      </div>
    </div>
  );
}
