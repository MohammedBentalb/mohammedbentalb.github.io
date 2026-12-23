import Link from "@/components/transition/transition-link";

export default function NotFound() {
  return (
    <section className="dark flex min-h-svh flex-col justify-center bg-paper px-5 text-ink md:px-10">
      <p className="font-display text-[28vw] leading-none text-accent md:text-[16rem]">404</p>
      <h1 className="mt-4 text-2xl">No page at this address.</h1>
      <Link href="/" className="mt-6 text-accent underline underline-offset-4">
        Go to the home page
      </Link>
    </section>
  );
}
