/**
 * An original line drawing of the couple walking hand in hand, in the same
 * stroke language as the programme's ritual icons.
 *
 * The walk is a CSS cycle: each leg swings from its hip, the free arms
 * counter-swing, and the whole pair bobs and drifts slowly sideways so they
 * read as walking rather than marching on the spot.
 */
export function WalkingCouple({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 300 190"
      style={{ width: '100%', height: 'auto' }}
      role="img"
      aria-label="គូស្វាមីភរិយាដើរជាមួយគ្នា"
      fill="none"
    >
      <style>{`
        .wc-s   { stroke: #4d4f3e; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; fill: none; }
        .wc-lim { stroke: #4d4f3e; stroke-width: 3.2; stroke-linecap: round; stroke-linejoin: round; fill: none; }
        .wc-thin{ stroke: #4d4f3e; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; fill: none; }
        .wc-dot { fill: #4d4f3e; }

        @media (prefers-reduced-motion: no-preference) {
          .wc-pair  { animation: wc-drift 12s ease-in-out infinite; }
          .wc-bob-a { animation: wc-bob 1.2s ease-in-out infinite; }
          .wc-bob-b { animation: wc-bob 1.2s ease-in-out infinite 0.6s; }
          .wc-legA  { animation: wc-swing 1.2s ease-in-out infinite; }
          .wc-legB  { animation: wc-swing 1.2s ease-in-out infinite 0.6s; }
          .wc-armA  { animation: wc-arm 1.2s ease-in-out infinite 0.6s; }
          .wc-armB  { animation: wc-arm 1.2s ease-in-out infinite; }
        }

        @keyframes wc-drift {
          0%, 100% { transform: translateX(-12px); }
          50%      { transform: translateX(12px); }
        }
        @keyframes wc-bob {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-2.4px); }
        }
        @keyframes wc-swing {
          0%, 100% { transform: rotate(13deg); }
          50%      { transform: rotate(-13deg); }
        }
        @keyframes wc-arm {
          0%, 100% { transform: rotate(-10deg); }
          50%      { transform: rotate(10deg); }
        }
      `}</style>

      <g className="wc-pair">
        {/* ================= the groom ================= */}
        <g className="wc-bob-a">
          {/* trousers — back leg, then front */}
          <g className="wc-legA" style={{ transformOrigin: '100px 110px' }}>
            <path className="wc-lim" d="M94 110 L90 138 L88 160" />
            <path className="wc-s" d="M82 163 Q88 157 94 161 L94 164 Q88 167 82 165 Z" />
          </g>
          <g className="wc-legB" style={{ transformOrigin: '100px 110px' }}>
            <path className="wc-lim" d="M107 110 L110 138 L112 160" />
            <path className="wc-s" d="M106 161 Q112 157 118 163 L118 165 Q112 167 106 164 Z" />
          </g>

          {/* shirt */}
          <path className="wc-s" d="M84 72 Q100 65 116 72 L118 112 Q100 118 82 112 Z" />
          {/* collar and placket */}
          <path className="wc-s" d="M93 69 L100 79 L107 69" />
          <path className="wc-thin" d="M100 79 V109" />
          {/* short sleeves */}
          <path className="wc-s" d="M84 72 L78 90 Q84 93 89 90" />
          <path className="wc-s" d="M116 72 L122 90 Q116 93 111 90" />

          {/* free arm */}
          <g className="wc-armA" style={{ transformOrigin: '83px 88px' }}>
            <path className="wc-lim" d="M83 88 L79 108 L81 122" />
          </g>
          {/* inside arm, reaching to her hand */}
          <path className="wc-lim" d="M117 88 L124 106 L138 118" />

          {/* head */}
          <path className="wc-s" d="M100 61 V69" />
          <circle className="wc-s" cx="100" cy="46" r="15" />
          <path className="wc-s" d="M85.5 42 Q89 27 100 27 Q111 27 114.5 42 Q107 35 100 35 Q93 35 85.5 42 Z" />
        </g>

        {/* ================= joined hands ================= */}
        <path className="wc-lim" d="M138 118 Q150 122 162 118" />
        <circle className="wc-dot" cx="150" cy="120" r="4" />

        {/* ================= the bride ================= */}
        <g className="wc-bob-b">
          {/* legs below the hem */}
          <g className="wc-legA" style={{ transformOrigin: '200px 114px' }}>
            <path className="wc-lim" d="M195 142 L193 160" />
            <path className="wc-s" d="M187 163 Q193 157 199 161 L199 164 Q193 167 187 165 Z" />
          </g>
          <g className="wc-legB" style={{ transformOrigin: '200px 114px' }}>
            <path className="wc-lim" d="M206 142 L208 160" />
            <path className="wc-s" d="M202 161 Q208 157 214 163 L214 165 Q208 167 202 164 Z" />
          </g>

          {/* bodice into a sampot that flares to the hem */}
          <path className="wc-s" d="M186 72 Q200 65 214 72 L216 108 L222 148 Q200 156 178 148 L184 108 Z" />
          {/* the sash across one shoulder */}
          <path className="wc-s" d="M189 69 Q200 90 213 110" />
          <path className="wc-thin" d="M193 67 Q204 88 217 108" />
          {/* folds in the skirt */}
          <path className="wc-thin" d="M195 116 L192 146 M207 116 L210 146" />
          {/* hem */}
          <path className="wc-thin" d="M181 147 Q200 153 219 147" />

          {/* inside arm, reaching to his hand */}
          <path className="wc-lim" d="M184 88 L176 106 L162 118" />
          {/* free arm */}
          <g className="wc-armB" style={{ transformOrigin: '217px 88px' }}>
            <path className="wc-lim" d="M217 88 L221 108 L219 122" />
          </g>
          {/* short sleeves */}
          <path className="wc-s" d="M186 72 L180 90 Q186 93 191 90" />
          <path className="wc-s" d="M214 72 L220 90 Q214 93 209 90" />

          {/* head, hair gathered into a bun */}
          <path className="wc-s" d="M200 61 V69" />
          <circle className="wc-s" cx="200" cy="46" r="15" />
          <path className="wc-s" d="M185.5 44 Q186 28 200 28 Q214 28 214.5 44 Q208 36 200 36 Q192 36 185.5 44 Z" />
          <circle className="wc-s" cx="200" cy="22" r="6.5" />
          <path className="wc-thin" d="M214 52 Q220 68 216 82" />
        </g>

        {/* the ground they are walking on */}
        <path className="wc-thin" d="M46 172 H254" strokeOpacity="0.3" />
      </g>
    </svg>
  )
}
