import Link from "next/link";

/**
 * The signed-out cart and My account of the Figma design: an invitation to
 * sign in or create an account, the trade desk in navy beside it, and three
 * short promises below.
 */
export function SignedOutPanel({
  title,
  text,
  next,
  promises,
}: {
  title: string;
  text: string;
  /** Where to come back to after signing in. */
  next: string;
  promises: [string, string, string];
}) {
  const query = `?next=${encodeURIComponent(next)}`;
  return (
    <>
      <div className="mt-12 grid gap-8 lg:grid-cols-[864fr_416fr]">
        <section className="flex flex-col bg-jh-light px-8 pt-9 pb-8">
          <h2 className="text-[2.1875rem] text-jh-navy">{title}</h2>
          <p className="mt-6 text-[0.9375rem] text-jh-ink">{text}</p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link href={`/sign-in${query}`} className="btn-navy h-[50px] w-[220px]">
              Sign in
            </Link>
            <Link
              href={`/register${query}`}
              className="inline-flex h-[50px] w-[220px] items-center justify-center rounded-[4px] bg-white text-[0.8125rem] text-jh-navy hover:bg-jh-soft"
            >
              Create an account
            </Link>
          </div>
          <p className="mt-auto pt-11 text-xs text-jh-ink">For salons, wig makers &amp; extension brands.</p>
        </section>
        <section aria-labelledby="bulk-help" className="flex flex-col bg-jh-navy px-7 pt-8 pb-8 text-white">
          <p className="text-[0.625rem] text-jh-mist uppercase">Here for your business</p>
          <h2 id="bulk-help" className="mt-9 text-[1.875rem]">
            Buying in bulk?
          </h2>
          <p className="mt-6 text-[0.9375rem] leading-[1.5] text-jh-mist">
            Samples, custom colour
            <br />
            and private labelling.
          </p>
          <Link href="/wholesale" className="mt-9 self-start text-[0.8125rem] whitespace-pre hover:underline">
            {"Request a quote  ↗"}
          </Link>
          <p className="mt-auto pt-8 text-[0.6875rem] text-jh-mist">Quote replies within 2 hours</p>
        </section>
      </div>
      <ul className="mt-12 grid gap-8 sm:grid-cols-3">
        {promises.map((promise) => (
          <li key={promise} className="border-t border-jh-line pt-6 text-[0.9375rem] text-jh-ink">
            {promise}
          </li>
        ))}
      </ul>
    </>
  );
}
