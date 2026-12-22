import React from 'react';

export const GameTitle = React.memo(function GameTitle() {
  return (
    <svg className="game-title" viewBox="0 0 600 250" role="img" aria-label="Cờ Phong Phú">
      <defs>
        <linearGradient id="title-gold" x2="0" y2="1">
          <stop stopColor="#ffffe0" />
          <stop offset=".5" stopColor="#ffe87a" />
          <stop offset=".55" stopColor="#ffd03e" />
          <stop offset="1" stopColor="#ffae23" />
        </linearGradient>
        <path id="title-star" d="m0-18 6 12 13 2-10 9 2 13-11-6-11 6 2-13-10-9 13-2Z" />
      </defs>
      <g strokeLinejoin="round" strokeLinecap="round">
        <path d="M23 150Q300 94 577 150L567 192L588 231Q298 181 12 231L35 190Z" stroke="#7d291a" strokeWidth="12" fill="#d83527" />
        <path d="M23 150Q300 94 577 150L567 192L588 231Q298 181 12 231L35 190Z" stroke="#ffdc65" strokeWidth="5" fill="none" />
        <g stroke="#983719" fill="url(#title-gold)" strokeWidth="5">
          <use href="#title-star" transform="translate(187 84) rotate(-14)" />
          <use href="#title-star" transform="translate(133 98) scale(.6)" />
          <use href="#title-star" transform="translate(413 84) rotate(14)" />
          <use href="#title-star" transform="translate(467 98) scale(.6)" />
        </g>
        {/* Outlined letters keep the same proportions when the board rotates or resizes. */}
        <g fill="url(#title-gold)" stroke="#932315" strokeWidth="10" paintOrder="stroke" fillRule="evenodd">
          <path d="M297 66H275C270 52 249 54 249 75S270 99 275 85H297C294 122 227 127 227 75S294 30 297 66Z" />
          <path d="M358 46Q368 46 366 32H380Q384 52 370 57C387 106 337 133 311 102C284 69 316 25 358 46ZM321 76C321 101 354 101 354 76S321 51 321 76ZM316 13H340L349 34H333Z" />
          <g transform="translate(49 140) rotate(-7)">
            <path d="M0 0H29C62 0 62 43 29 43H17V59H0ZM17 14V29H26C38 29 38 14 26 14Z" />
          </g>
          <path d="M106 133L123 131V152L143 150V129L160 128V187L143 188V165L123 167V190L106 192Z" />
          <path d="M167 156C167 114 229 114 229 156S167 198 167 156ZM185 156C185 177 211 177 211 156S185 135 185 156Z" />
          <path d="M236 124H253L275 156V123H292V182H275L253 151V183H236Z" />
          <path d="M359 144H341C335 132 316 135 316 153S338 174 342 161H328V149H360C363 195 298 195 298 153S354 114 359 144Z" />
          <g transform="translate(382 124) rotate(3)">
            <path d="M0 0H29C62 0 62 43 29 43H17V59H0ZM17 14V29H26C38 29 38 14 26 14Z" />
          </g>
          <path d="M439 128L456 129V150L476 152V131L493 133V192L476 190V167L456 165V188L439 187Z" />
          <path d="M500 134L517 136V169Q517 181 527 182T537 172V139L554 141V174C554 210 500 202 500 167ZM519 129L528 113L549 115L533 130Z" />
        </g>
      </g>
    </svg>
  );
});
