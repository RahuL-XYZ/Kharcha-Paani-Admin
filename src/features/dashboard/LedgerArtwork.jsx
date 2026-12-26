import { useId } from 'react';

const sheet = 'M20 112 156 32l137 80-137 80z';
const detail = 'M67 112 156 60l89 52-89 52z';

export default function LedgerArtwork() {
  const id = useId();
  return (
    <svg className="ledger-art" viewBox="0 0 322 219" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id + '-face'} x1="65" y1="132" x2="221" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor="#15362a" stopOpacity=".45" />
          <stop offset="1" stopColor="#36d89d" stopOpacity=".34" />
        </linearGradient>
        <linearGradient id={id + '-stroke'} x1="41" y1="168" x2="230" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3ddb9d" stopOpacity=".15" />
          <stop offset="1" stopColor="#a1ffce" stopOpacity=".9" />
        </linearGradient>
      </defs>
      <path d="M156 4v209M6 112h310" stroke="#7ef1c0" strokeOpacity=".24" strokeDasharray="2 6" />
      <path d={sheet} transform="translate(0 22)" stroke="#6de9b1" strokeOpacity=".24" />
      <path d={sheet} transform="translate(0 11)" fill="#16372c" fillOpacity=".5" stroke="#6de9b1" strokeOpacity=".31" />
      <path d={sheet} fill={'url(#' + id + '-face)'} stroke={'url(#' + id + '-stroke)'} />
      <path d={detail} stroke="#7ef1c0" strokeOpacity=".28" />
      <path d="M109 102l90 0m-104 10h119m-102 10h88m-69 10h49" stroke="#7ef1c0" strokeOpacity=".28" />
      <path d="M117 112l25-15 17 10 24-15 15 9-39 23-17-10-12 7z" fill="#a1ffce" fillOpacity=".72" />
      <g fill="#a1ffce">
        <circle cx="156" cy="32" r="2.6" />
        <circle cx="293" cy="112" r="2.6" />
        <circle cx="156" cy="192" r="2" opacity=".62" />
      </g>
      <path d="M240 48h18m-9-9v18m-207 77h14m-7-7v14" stroke="#a1ffce" strokeOpacity=".66" />
    </svg>
  );
}
