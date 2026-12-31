import { HeroCarousel } from "@/components/layout/HeroCarousel";

export default function Home() {
  return (
    <main className="min-h-screen w-full bg-[#f7f7f8] text-neutral-950 transition-colors duration-200 dark:bg-neutral-950 dark:text-neutral-100">
      <HeroCarousel />
    </main>
  );
}
