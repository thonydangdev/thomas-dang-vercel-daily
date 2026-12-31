"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import type { Category } from "@/lib/api/types";

const DEBOUNCE_MS = 300;
const MIN_AUTO_SEARCH_LENGTH = 3;

/**
 * Owns the search controls. The URL is the source of truth for the results,
 * which arrive as server-rendered children.
 */
export function SearchPanel({
  categories,
  children,
}: {
  categories: Category[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const debounce = useRef<ReturnType<typeof setTimeout>>(undefined);

  const urlQuery = searchParams.get("q") ?? "";
  const urlCategory = searchParams.get("category") ?? "";

  const [query, setQuery] = useState(urlQuery);
  const [category, setCategory] = useState(urlCategory);
  const [requested, setRequested] = useState({ urlQuery, urlCategory });

  // Follow URL changes this component didn't ask for, such as Back or the
  // header link. While a search is pending, keep what the user is typing.
  if (
    !isPending &&
    (requested.urlQuery !== urlQuery || requested.urlCategory !== urlCategory)
  ) {
    setRequested({ urlQuery, urlCategory });
    setQuery(urlQuery);
    setCategory(urlCategory);
  }

  useEffect(() => () => clearTimeout(debounce.current), []);

  function search(
    nextQuery: string,
    nextCategory: string,
    history: "push" | "replace",
  ) {
    clearTimeout(debounce.current);
    const next = { urlQuery: nextQuery.trim(), urlCategory: nextCategory };

    const params = new URLSearchParams();
    if (next.urlQuery) params.set("q", next.urlQuery);
    if (next.urlCategory) params.set("category", next.urlCategory);
    const href = params.size > 0 ? `/search?${params}` : "/search";

    startTransition(() => {
      setRequested(next);
      router[history](href, { scroll: false });
    });
  }

  function handleQueryChange(value: string) {
    clearTimeout(debounce.current);
    setQuery(value);

    const length = value.trim().length;
    if (length === 0) {
      // Cleared: drop the old search at once instead of leaving it on screen.
      search("", category, "replace");
    } else if (length >= MIN_AUTO_SEARCH_LENGTH) {
      debounce.current = setTimeout(
        () => search(value, category, "replace"),
        DEBOUNCE_MS,
      );
    }
  }

  return (
    <>
      <form
        action="/search"
        role="search"
        className="mb-10"
        onSubmit={(event) => {
          event.preventDefault();
          search(query, category, "push");
        }}
      >
        <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
          <SearchInput value={query} onChange={handleQueryChange} />
          <CategoryFilter
            categories={categories}
            value={category}
            onChange={(value) => {
              setCategory(value);
              search(query, value, "push");
            }}
          />
          <button type="submit" className="btn btn-primary h-11 sm:w-28">
            {isPending ? "Searching…" : "Search"}
          </button>
        </div>
        <p id="search-hint" className="mt-2 text-sm text-muted">
          Results update after {MIN_AUTO_SEARCH_LENGTH} characters, or press
          Enter.
        </p>
      </form>

      <div
        aria-busy={isPending}
        className="transition-opacity aria-busy:opacity-50"
      >
        {children}
      </div>
    </>
  );
}

function SearchInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor="q" className="mb-1.5 block text-sm font-medium">
        Keywords
      </label>
      <input
        id="q"
        name="q"
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        maxLength={100}
        placeholder="Search articles…"
        aria-describedby="search-hint"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-md border border-neutral-400 bg-background px-3 text-base"
      />
    </div>
  );
}

function CategoryFilter({
  categories,
  value,
  onChange,
}: {
  categories: Category[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label
        htmlFor="category"
        className="mb-1.5 block text-sm font-medium"
      >
        Category
      </label>
      <select
        id="category"
        name="category"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-md border border-neutral-400 bg-background px-3 text-base sm:w-48"
      >
        <option value="">All categories</option>
        {categories.map(({ slug, name }) => (
          <option key={slug} value={slug}>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
}
