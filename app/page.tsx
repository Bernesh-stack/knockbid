
export default function Home() {
  return (
    <main className="min-h-screen bg-ivory text-navy">

   
      <nav className="flex items-center justify-between px-8 md:px-16 py-7">
        <h2 className="font-display text-2xl font-bold tracking-tight">
          KNOCKBID<span className="text-gold">.</span>
        </h2>

        <span className="text-sm font-sans tracking-wide">
          THE ART OF THE AUCTION
        </span>
      </nav>

     
      <section className="px-8 md:px-16 py-24 md:py-32">

        <div className="max-w-4xl">

          <p className="font-sans text-sm uppercase tracking-[0.25em] text-teal mb-8">
            Discover. Compete. Win.
          </p>

          <h1 className="font-display text-5xl md:text-7xl leading-tight">
            The next bid
            <br />
            could be <span className="italic text-teal">yours.</span>
          </h1>

          <div className="mt-10 max-w-md">
            <p className="font-sans text-base md:text-lg leading-relaxed text-navy/70">
              Discover exceptional finds, compete in live auctions,
              and make every bid count.
            </p>
          </div>

          <a
            href="#featured-auctions"
            className="inline-block mt-10 bg-gold text-navy px-8 py-4
            font-sans text-sm font-semibold hover:opacity-90 transition"
          >
            Explore auctions →
          </a>

        </div>
      </section>

      {/* Featured Auctions - Day 5 */}
      <section
        id="featured-auctions"
        className="px-8 md:px-16 py-20 border-t border-navy/10"
      >
        <h2 className="font-display text-3xl md:text-4xl">
          Featured Auctions
        </h2>

      

      </section>

      
      <section
        id="categories"
        className="px-8 md:px-16 py-20 border-t border-navy/10"
      >
        <h2 className="font-display text-3xl md:text-4xl">
          Explore Categories
        </h2>


      </section>

      {/* Footer */}
      <footer className="px-8 md:px-16 py-8 border-t border-navy/10">
        <p className="text-sm text-navy/60 font-sans">
          © 2026 KNOCKBID. All rights reserved.
        </p>
      </footer>

    </main>
  );
}
