import { View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'

interface CirclLogoProps {
  size?: number
}

/**
 * The CIRCL brand logomark — three overlapping circles forming a Venn diagram,
 * matching the web app's SVG logo exactly.
 */
export function CirclLogo({ size = 36 }: CirclLogoProps) {
  const s = size
  const r = s * 0.306   // circle radius ≈ 11/36 of total size
  const cx1 = s * 0.361 // left circle centre x  ≈ 13/36
  const cx2 = s * 0.639 // right circle centre x ≈ 23/36
  const cx3 = s * 0.5   // bottom circle centre x (centred)
  const cy12 = s * 0.361 // top circles centre y
  const cy3 = s * 0.639  // bottom circle centre y

  return (
    <View style={{ width: s, height: s }}>
      <Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
        <Circle cx={cx1} cy={cy12} r={r} fill="#E8A838" opacity={0.9} />
        <Circle cx={cx2} cy={cy12} r={r} fill="#1A6B8A" opacity={0.85} />
        <Circle cx={cx3} cy={cy3} r={r} fill="#4ECCA3" opacity={0.8} />
      </Svg>
    </View>
  )
}
