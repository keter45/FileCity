import { useLang } from '../i18n/useLang.ts'

/** Letreiro no espírito do logo japonês do jogo: azul pontilhado, contorno branco e lateral preta. */
export function Wordmark() {
  const { ui } = useLang()
  const layer = (dy: number, extra: React.SVGProps<SVGTextElement>) => <text x="150" y={86 + dy} textAnchor="middle" fontSize="72" {...extra}>File Island</text>
  const top = (extra: React.SVGProps<SVGTextElement>) => <text x="150" y="30" textAnchor="middle" fontSize="30" letterSpacing="1" {...extra}>{ui.title}</text>
  return (
    <svg className="wordmark" viewBox="0 0 300 104" role="img" aria-label={`${ui.title}, File Island`}>
      <defs>
        <pattern id="dither" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#1aa3bd" /><path d="M0 0h2v2H0zM2 2h2v2H2z" fill="#0c7490" /></pattern>
      </defs>
      <g strokeLinejoin="miter">
        {layer(7, { fill: '#10131f', stroke: '#10131f', strokeWidth: 15 })}
        {layer(0, { fill: '#10131f', stroke: '#10131f', strokeWidth: 15 })}
        {layer(0, { fill: '#fff', stroke: '#fff', strokeWidth: 8 })}
        {layer(0, { fill: 'url(#dither)' })}
        {top({ fill: '#10131f', stroke: '#10131f', strokeWidth: 10 })}
        {top({ fill: '#fff', stroke: '#fff', strokeWidth: 5 })}
        {top({ fill: '#d3183a' })}
      </g>
    </svg>
  )
}
