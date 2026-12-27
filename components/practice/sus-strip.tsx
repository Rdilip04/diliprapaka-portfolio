const SCORES = [65, 77.5, 90, 95, 95];
const AVERAGE = 84.5;
const BENCHMARK = 68;
const MIN = 50;

const left = (score: number) => `${((score - MIN) / (100 - MIN)) * 100}%`;

/** NextStep's five usability scores on one line, with the benchmark they have to beat. Sized to its container. */
export function SusStrip() {
  return (
    <figure className="text-[#14181f]">
      <p className="font-poster text-[47cqw] font-bold leading-[0.78] text-[#2521b0]">{AVERAGE}</p>
      <div
        role="img"
        aria-label={`Five scores from ${MIN} to 100: ${SCORES.join(", ")}. The benchmark is ${BENCHMARK}.`}
        className="relative mt-[14cqw] h-[4cqw] border-b-3 border-[#14181f]"
      >
        <span className="absolute bottom-0 h-[8cqw] border-l-3 border-[#14181f]" style={{ left: left(BENCHMARK) }} />
        <span
          className="absolute bottom-[8.5cqw] -translate-x-1/2 whitespace-nowrap text-[max(0.875rem,2.8cqw)] font-semibold"
          style={{ left: left(BENCHMARK) }}
        >
          Benchmark {BENCHMARK}
        </span>
        {SCORES.map((score, i) => (
          <span
            key={i}
            className="absolute h-[4.4cqw] w-[4.4cqw] -translate-x-1/2 rounded-full bg-[#2f2be6]"
            style={{ left: left(score), bottom: SCORES.indexOf(score) === i ? "0.8cqw" : "5.6cqw" }}
          />
        ))}
      </div>
      <div aria-hidden className="mt-[1.5cqw] flex justify-between text-[max(0.875rem,2.8cqw)]">
        <span>{MIN}</span>
        <span>100</span>
      </div>
      <figcaption className="mt-[2cqw] text-[max(1rem,3cqw)]">NextStep’s average on the System Usability Scale</figcaption>
    </figure>
  );
}
