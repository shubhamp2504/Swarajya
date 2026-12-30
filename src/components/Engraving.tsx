/** Original engraved field illustrations; not measured reconstructions. */
export function Engraving({ sea = false }: { sea?: boolean }) {
  return (
    <svg
      className="engraving"
      viewBox="0 0 240 124"
      aria-hidden="true"
      fill="none"
      strokeLinejoin="round"
    >
      {sea ? (
        <>
          <g stroke="#c6e0cb" opacity=".75">
            {[0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                d={`M${9 + i * 6} ${98 + i * 4}q27 4 53 0t52 1 56-1 55 0`}
              />
            ))}
          </g>
          <path
            fill="#504e3c"
            stroke="#393e32"
            d="M22 83 53 64 98 60 118 55 167 59 208 76 218 88 173 96 78 98Z"
          />
        </>
      ) : (
        <>
          <path
            fill="#747355"
            stroke="#393e32"
            d="m10 106 24-13 9-13 19-5 15-18 38-6 31 5 14 13 28 6 14 14 28 18-55-6-36 7-48-6-37 8Z"
          />
          <path
            fill="#b6a477"
            d="m15 104 35-21 14-3 18-18 29-6-25 15-12 18-12 5 8-11-19 8-9 8Zm76-8 21-27 18-10-9 16-15 11-5 13Z"
          />
          <g stroke="#403f30" opacity=".65">
            {Array.from({ length: 19 }, (_, i) => (
              <path
                key={i}
                d={`m${43 + i * 7.5} ${83 + Math.sin(i / 3) * 8} -${7 + (i % 5)} ${12 + (i % 7)}`}
              />
            ))}
          </g>
        </>
      )}
      <g
        transform={sea ? "translate(2 16)" : "translate(0 -1)"}
        stroke="#37382d"
        strokeWidth="1.4"
      >
        <path fill="#afa07a" d="m48 61 37-13 53 2 49 12-18 9-68 2Z" />
        <path fill="#c7b38c" d="m45 59 54 9 1 13-55-12Z" />
        <path fill="#847857" d="m99 68 85-11 1 13-85 11Z" />
        {Array.from({ length: 13 }, (_, i) => (
          <path
            fill="#b6a37c"
            key={i}
            d={`m${99 + i * 6.6} ${68 - i * 0.84}v-4l4-.7v4Z`}
          />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <path
            fill="#cfba93"
            key={i}
            d={`m${46 + i * 6.6} ${59 + i * 1.05}v-4l4 1v4Z`}
          />
        ))}
        {[48, 99, 183].map((x, i) => (
          <g key={x} transform={`translate(${x} ${[60, 68, 57][i]})`}>
            <path fill="#918361" d="M-6-2q6-4 12 0l1 13q-7 5-14 0Z" />
            <ellipse cy="-2" rx="6" ry="2.4" fill="#caba94" />
            <path d="M-4 2v7m3-5v5m6-9v8" strokeWidth=".7" />
          </g>
        ))}
        <path fill="#b5a17c" d="m75 49 0-10 19-3 14 4v10l-19 3Z" />
        <path fill="#655d49" d="m71 40 12-10 17-1 12 10-23 3Z" />
        {!sea && (
          <>
            <path fill="#d2ba8f" d="m117 52 0-15 12-3 17 5v13l-17 3Z" />
            <path fill="#75694f" d="m113 38 12-11 10 1 15 11-21 2Z" />
            <path d="m123 41 0 7m9-6v6m6-5v5" strokeWidth="2" />
          </>
        )}
        <path d="M151 58V14" strokeWidth="2" />
        <path
          d="M152 14q9 6 22 2l-9 6 7 3q-11 3-20-1Z"
          fill="#eb863e"
          stroke="#a75e29"
        />
      </g>
    </svg>
  );
}
