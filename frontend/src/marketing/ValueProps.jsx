// Four short, true claims. Every one is verifiable against the product today —
// no invented metrics, no "trusted by N users", no testimonials. See
// DECISIONS.md § "Marketing page invents nothing". Copy is final per the
// marketing redesign handoff.

const PROPS = [
  {
    title: 'Free to use',
    body: "Every published calculator is free, without usage limits — and that doesn't change.",
  },
  {
    title: 'No signup to calculate',
    body: 'Run any calculator anonymously. An account is never a wall in front of the math.',
  },
  {
    title: 'Save your scenarios',
    body: 'With a free account your saved plans open on every device you use. Rename and revisit them as life changes.',
  },
  {
    title: 'Private by design',
    body: "What you type into a calculator stays in your browser unless you save it to an account. We don't sell your data, and you can export or delete it yourself.",
  },
]

export default function ValueProps() {
  return (
    <section className="bg-gray-50 border-y border-gray-100">
      <div className="max-w-6xl mx-auto px-6 py-16 sm:py-[88px] grid lg:grid-cols-[1fr_2fr] gap-10">
        <div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-gray-900">
            Built to be trusted
          </h2>
          <p className="mt-3 text-base leading-relaxed text-gray-600">
            Your numbers are your business.
          </p>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
          {PROPS.map(({ title, body }) => (
            <div key={title} className="border-t-2 border-gray-900 pt-4">
              <dt className="text-lg font-bold text-gray-900">{title}</dt>
              <dd className="mt-1.5 text-[15px] text-gray-600 leading-relaxed">{body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
