// The large title at the top of a tab on phones. It scrolls away with the page.
export default function PhoneTopBar({ title }: { title: string }) {
  return (
    <header className="lg:hidden pt-[env(safe-area-inset-top)]">
      <h1 className="w-full max-w-xl mx-auto px-4 pt-5 pb-3 text-[32px] leading-10 font-bold tracking-tight text-gray-900">
        {title}
      </h1>
    </header>
  )
}
