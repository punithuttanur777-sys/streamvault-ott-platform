export default function HeroSkeleton() {
  return (
    <div className="relative h-[56vw] min-h-[320px] max-h-[90vh] w-full bg-brand-gray">
      <div className="absolute inset-0 bg-gradient-to-r from-brand-black/60 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
        <div className="h-10 md:h-14 w-3/4 max-w-md skeleton rounded mb-4" />
        <div className="h-4 w-full max-w-xl skeleton rounded mb-2" />
        <div className="h-4 w-2/3 max-w-lg skeleton rounded mb-4" />
        <div className="h-10 w-32 skeleton rounded" />
      </div>
    </div>
  );
}
