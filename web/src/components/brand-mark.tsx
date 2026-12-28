/** The Avaaz mark: one voice wave with two echoes, black on orange. The colours belong to the
 *  logo, so they stay the same in both themes. Keep in step with src/app/icon.svg. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1024 1024" className={className} fill="none" stroke="#0b0b0d" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect width="1024" height="1024" rx="250" fill="#ff6812" stroke="none" />
      <path strokeWidth="28" strokeOpacity="0.25" d="M112 512C200 512 270 406 328 406C392 406 416 690 500 690C580 690 600 455 672 455C745 455 830 512 940 512" />
      <path strokeWidth="28" strokeOpacity="0.33" d="M112 512C200 512 260 459 310 459C372 459 392 604 468 604C552 604 562 435 638 435C715 435 735 530 816 530C870 530 890 512 940 512" />
      <path strokeWidth="82" d="M112 512C208 512 214 590 304 590C392 590 396 238 422 238C510 238 550 790 600 790C690 790 695 448 768 448C840 448 850 512 940 512" />
    </svg>
  );
}
