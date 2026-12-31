import Link from "next/link";

export function MessagePage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="container-page flex flex-col items-center gap-4 py-24 text-center">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="max-w-md text-pretty text-muted">{description}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {children ?? (
          <>
            <Link href="/" className="btn btn-primary">
              Go to homepage
            </Link>
            <Link href="/search" className="btn btn-secondary">
              Search articles
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
