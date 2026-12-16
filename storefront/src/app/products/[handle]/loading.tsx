/**
 * Keeps a painted product chrome during RSC navigation so the route
 * never flashes empty cream.
 */
export default function ProductLoading() {
  return (
    <div className="border-b border-[var(--line)]">
      <div className="container-choc py-10 lg:py-14">
        <div className="mb-6 h-3 w-40 rounded-sm bg-cream-deep/70" />
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="aspect-[4/5] bg-cream-deep/50 sm:aspect-[5/6]" />
          </div>
          <div className="space-y-5 lg:col-span-5">
            <div className="h-3 w-20 rounded-sm bg-gold/30" />
            <div className="h-10 w-2/3 rounded-sm bg-cream-deep/80" />
            <div className="h-4 w-1/3 rounded-sm bg-cream-deep/60" />
            <div className="mt-8 h-8 w-24 rounded-sm bg-cream-deep/70" />
            <div className="mt-6 h-12 w-full rounded-sm bg-accent/80" />
          </div>
        </div>
      </div>
    </div>
  );
}
