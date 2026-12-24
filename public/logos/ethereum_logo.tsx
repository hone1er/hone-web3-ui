import type { SVGProps } from 'react';

export default function EthereumLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="500"
      height="500"
      viewBox="-120 -30 500 500"
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g
        stroke="none"
        strokeWidth="1"
        fill="none"
        fillRule="evenodd"
      >
        <g fillRule="nonzero">
          <polygon
            fill="#343434"
            points="127.56 0 125.09 9.14 125.09 279.64 127.56 281.87 255.12 210.98"
          ></polygon>
          <polygon
            fill="#8C8C8C"
            points="127.56 0 0 210.98 127.56 281.87 127.56 150.86"
          ></polygon>
          <polygon
            fill="#3C3C3B"
            points="127.56 302.71 126.14 304.32 126.14 414.35 127.56 417 255.19 237.89"
          ></polygon>
          <polygon
            fill="#8C8C8C"
            points="127.56 417 127.56 302.71 0 237.89"
          ></polygon>
          <polygon
            fill="#141414"
            points="127.56 281.87 255.12 210.98 127.56 150.86"
          ></polygon>
          <polygon
            fill="#393939"
            points="0 210.98 127.56 281.87 127.56 150.86"
          ></polygon>
        </g>
      </g>
    </svg>
  );
}
