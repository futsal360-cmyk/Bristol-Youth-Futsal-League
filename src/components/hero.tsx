export function Hero() {
  return (
    <section className="relative z-0 bg-[#141218] text-white">
      <h1 className="sr-only">Bristol Youth Futsal League</h1>
      <div className="relative aspect-[16/9] max-h-[22rem] overflow-hidden sm:max-h-[26rem] lg:max-h-none">
        <img
          src="/photos/hero-home.jpg"
          alt="Futsoul. Bristol Futsal League. A player in a purple shirt runs with the ball as two players in orange chase."
          width={1600}
          height={900}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      </div>
    </section>
  );
}
