import React from "react";

export function Buddy({ pink = false }) {
  const ink = "#183d35",
    body = pink ? "#ff8b79" : "#ffcf53",
    side = pink ? "#df5f55" : "#ec9e35";
  return (
    <g
      stroke={ink}
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <path
        strokeWidth="8"
        d="M37 106 Q39 138 19 141 M85 106 Q79 133 102 140 M10 65 Q-15 76 -23 47 M112 66 Q140 71 143 42"
      />
      <g fill={ink}>
        <ellipse
          cx="14"
          cy="142"
          rx="14"
          ry="7"
          transform="rotate(-16 14 142)"
        />
        <ellipse
          cx="106"
          cy="141"
          rx="14"
          ry="7"
          transform="rotate(18 106 141)"
        />
      </g>
      <rect x="3" y="6" width="124" height="117" rx="27" fill={side} />
      <rect width="115" height="114" rx="25" fill={body} />
      <path d="M10 28 Q10 11 27 10" stroke="#fff9" strokeWidth="6" />
      <g fill={ink} stroke="none">
        {[
          [22, 23],
          [92, 23],
          [22, 92],
          [92, 92],
        ].map(([x, y]) => (
          <circle key={x + "-" + y} cx={x} cy={y} r="7" />
        ))}
        <g className="eyes">
          {[37, 78].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="51" rx="5.4" ry="8.5" />
              <circle cx={x + 1} cy="48" r="2" fill="white" />
            </g>
          ))}
        </g>
        {[27, 88].map((x) => (
          <ellipse
            key={x}
            cx={x}
            cy="65"
            rx="9"
            ry="5"
            fill={pink ? "#ff5258" : "#ff9670"}
          />
        ))}
      </g>
      {pink ? (
        <path d="M46 63 Q57 80 69 63" />
      ) : (
        <>
          <path d="M44 62 Q57 65 71 62 C70 86 43 84 44 62Z" fill={ink} />
          <path
            d="M49 73 Q59 68 66 73 Q59 82 49 73"
            fill="#ff907e"
            stroke="none"
          />
        </>
      )}
      {pink && (
        <g
          transform="translate(82 -4) rotate(12)"
          fill="#fffdf3"
          strokeWidth="2.8"
        >
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse
              key={a}
              cy="-12"
              rx="8"
              ry="11"
              transform={"rotate(" + a + ")"}
            />
          ))}
          <circle r="8" fill="#ffce46" />
        </g>
      )}
    </g>
  );
}
export function Friends() {
  return (
    <svg
      className="friends"
      viewBox="0 0 450 250"
      aria-label="Zwei fröhliche Würfelfreunde"
    >
      <g fill="#174632" opacity=".14">
        <ellipse cx="140" cy="226" rx="81" ry="9" />
        <ellipse cx="319" cy="226" rx="68" ry="8" />
      </g>
      <g transform="translate(61 58) rotate(-12 60 60)">
        <g className="hop">
          <Buddy />
        </g>
      </g>
      <g transform="translate(270 87) scale(.87) rotate(12 60 60)">
        <g className="hop second">
          <Buddy pink />
        </g>
      </g>
      <path
        className="heart"
        d="M226 63C214 51 193 40 202 25Q212 12 226 27Q241 10 251 27C258 39 240 54 226 63"
        fill="#ff796b"
        stroke="#183d35"
        strokeWidth="3.5"
      />
      {[
        [28, 91, 1],
        [369, 38, 0.78],
        [421, 161, 0.63],
        [233, 178, 0.52],
      ].map(([x, y, k]) => (
        <path
          key={x}
          transform={"translate(" + x + " " + y + ") scale(" + k + ")"}
          fill="#ffce48"
          stroke="#183d35"
          strokeWidth="3"
          d="M0 -20Q3 -3 16 0Q3 3 0 20Q-3 3 -16 0Q-3 -3 0 -20Z"
        />
      ))}
      <path
        d="M62 43l-12 -9m25 0 -4 -14m335 85 12 -9m-17 -2 6 -13"
        stroke="#1b473c"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function Hills() {
  return (
    <svg
      className="hills"
      viewBox="0 0 1440 240"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        fill="#cee7ae"
        d="M0 10 Q170 12 334 117T795 143 Q1060 12 1440 75V240H0"
      />
      <path
        fill="#99cf9c"
        d="M0 121Q245 75 558 184T1160 98Q1310 10 1440 10V240H0"
      />
      <path
        fill="#64af8e"
        d="M0 110Q272 223 636 173T1164 171Q1300 199 1440 133V240H0"
      />
      {[
        [77, 166],
        [178, 138],
        [353, 211],
        [1255, 125],
        [1378, 199],
        [1094, 218],
      ].map(([x, y]) => (
        <g key={x} transform={"translate(" + x + " " + y + ")"}>
          <path
            d="M0 0q1 23 -6 33m5 -12q8 -11 16 -9q-4 9 -16 9"
            stroke="#387e66"
            strokeWidth="3"
            fill="#387e66"
          />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse
              key={a}
              cy="-8"
              rx="5.4"
              ry="8"
              transform={"rotate(" + a + ")"}
              fill="#fffced"
            />
          ))}
          <circle r="5" fill="#ffbd37" />
        </g>
      ))}
    </svg>
  );
}
