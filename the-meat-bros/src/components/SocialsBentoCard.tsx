import { ArrowRight } from 'lucide-react';
import { BRAND_CONFIG } from '../config/links';
import { SocialPlatformIcon } from './Icons';

export function SocialsBentoCard() {
  return (
    <section
      aria-labelledby="socials-directory-heading"
      className="rounded-3xl bg-white p-4 shadow-[0_12px_30px_rgba(17,17,17,0.06)] ring-1 ring-black/[0.06] animate-hub-fade animate-hub-delay-2"
    >
      <div className="px-1.5 pb-2 pt-1">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#7A7A85]">
          {BRAND_CONFIG.socialSectionKicker}
        </p>
        <h2
          id="socials-directory-heading"
          className="mt-0.5 text-[16px] font-extrabold tracking-[-0.025em] text-[#141416]"
        >
          {BRAND_CONFIG.socialSectionTitle}
        </h2>
      </div>

      <div className="divide-y divide-[#EFEFF2]">
        {BRAND_CONFIG.socials.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-[62px] items-center justify-between gap-3 rounded-2xl px-1.5 py-2.5 transition-colors duration-150 hover:bg-[#FAFAFB] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1414]"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3F3F5] text-[#141416] ring-1 ring-inset ring-black/[0.05] transition-colors duration-150 group-hover:bg-[#141416] group-hover:text-white">
                <SocialPlatformIcon id={item.id} className="h-[19px] w-[19px]" />
              </span>

              <div className="min-w-0 flex-1">
                <span className="block text-[14.5px] font-bold leading-snug tracking-[-0.015em] text-[#141416]">
                  {item.label}
                </span>
                <span className="block truncate text-[12px] font-medium text-[#64646E]">
                  {item.handle}
                </span>
              </div>
            </div>

            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3F3F5] text-[#141416] transition-all duration-150 group-hover:bg-[#9B1414] group-hover:text-white group-active:bg-[#9B1414] group-active:text-white"
            >
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={2.35}
              />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
