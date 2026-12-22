import { ArrowDefs, INK } from './primitives';

const P = 'sso';

/**
 * Question d182829d — the SSO implementation landscape.
 *
 * Redrawn from the original exam figure: five boxes joined by four unlabelled
 * one-way arrows. The original also has a Salesforce logo floating above Org 1.
 * It carries no information and covers one of the lines, so it is left out.
 */
export function SsoLandscape() {
  return (
    <svg
      viewBox="0 0 640 330"
      role="img"
      aria-label={ALT}
      style={{ width: '100%', height: 'auto' }}
    >
      <ArrowDefs prefix={P} />

      <Box x={20} y={130} lines={['PingFederate']} />
      <Box x={250} y={130} lines={['Salesforce', 'Org 1']} />
      <Box x={480} y={20} lines={['Financial', 'System']} />
      <Box x={480} y={130} lines={['Salesforce', 'Org 2']} />
      <Box x={480} y={240} lines={['CPQ', 'System']} />

      <Flow d="M 160 165 L 246 165" />
      <Flow d="M 320 130 L 320 55 L 476 55" />
      <Flow d="M 390 165 L 476 165" />
      <Flow d="M 320 200 L 320 275 L 476 275" />
    </svg>
  );
}

function Box({ x, y, lines }: { x: number; y: number; lines: string[] }) {
  const first = y + 40 - (lines.length - 1) * 10;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={140}
        height={70}
        rx={6}
        fill={INK.panel}
        stroke={INK.lineStrong}
      />
      {lines.map((line, i) => (
        <text
          key={line}
          x={x + 70}
          y={first + i * 20}
          textAnchor="middle"
          fontSize={15}
          fill={INK.labelHi}
        >
          {line}
        </text>
      ))}
    </g>
  );
}

function Flow({ d }: { d: string }) {
  return (
    <path
      d={d}
      fill="none"
      stroke={INK.call}
      strokeWidth={1.5}
      markerEnd={`url(#${P}-call)`}
    />
  );
}

const ALT =
  'Component diagram with five boxes joined by one-way arrows. PingFederate is on the ' +
  'left, with an arrow to Salesforce Org 1 in the middle. Three arrows leave Salesforce ' +
  'Org 1 for the boxes on the right: Financial System at the top, Salesforce Org 2 in ' +
  'the middle and CPQ System at the bottom. None of the arrows is labelled.';

export const ssoLandscape = {
  Svg: SsoLandscape,
  alt: ALT,
  caption: 'The SSO implementation landscape. Each arrow points to the system the user is logged in to.',
};
