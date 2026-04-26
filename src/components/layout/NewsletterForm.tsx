'use client';

export default function NewsletterForm() {
  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="flex gap-0"
    >
      <input
        type="email"
        placeholder="Votre email"
        className="flex-1 h-10 bg-anthracite border border-blanc/10 px-3 font-inter text-xs text-blanc placeholder:text-blanc/30 focus:outline-none focus:border-or transition-colors"
      />
      <button
        type="submit"
        className="h-10 px-4 bg-or text-noir font-inter text-[9px] tracking-[0.15em] uppercase font-semibold hover:bg-or-clair transition-colors flex-shrink-0"
      >
        OK
      </button>
    </form>
  );
}
