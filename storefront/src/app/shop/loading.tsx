/** Painted shop chrome during navigations — never empty cream. */
export default function ShopLoading() {
  return (
    <div className="border-b border-[var(--line)]">
      <div className="container-choc section-pad !pb-10">
        <p className="eyebrow">Collection</p>
        <h1 className="display-lg mt-3">Shop</h1>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-square bg-cream-deep/45" />
          ))}
        </div>
      </div>
    </div>
  );
}
