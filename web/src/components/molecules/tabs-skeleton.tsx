/** The tab strip of a loading state: the real labels, in the box of `ListingTabs`. */
export function TabsSkeleton({ labels }: { labels: readonly string[] }) {
  return (
    <div aria-hidden="true" className="flex min-w-0 border-b border-border">
      {labels.map((label) => (
        <div key={label} data-slot="skeleton-tab" className="flex min-h-pms-touch items-center px-3">
          <span className="text-pms-label">{label}</span>
        </div>
      ))}
    </div>
  );
}
