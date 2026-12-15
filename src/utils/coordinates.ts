export type CoordFormat = 'dd' | 'dms' | 'ddm'

export const COORD_FORMATS: { id: CoordFormat; label: string }[] = [
  { id: 'dd', label: 'DD' },
  { id: 'dms', label: 'DMS' },
  { id: 'ddm', label: 'DDM' },
]

function pad(value: number, width: number) {
  return String(value).padStart(width, '0')
}

function splitDegrees(value: number) {
  const negative = value < 0
  const abs = Math.abs(value)
  let degrees = Math.floor(abs)
  const minutesFloat = (abs - degrees) * 60
  let minutes = Math.floor(minutesFloat)
  let seconds = (minutesFloat - minutes) * 60

  if (seconds >= 59.995) {
    seconds = 0
    minutes += 1
  }
  if (minutes >= 60) {
    minutes = 0
    degrees += 1
  }

  return { negative, degrees, minutes, minutesFloat, seconds }
}

function hemisphere(negative: boolean, positive: string, negativeLabel: string) {
  return negative ? negativeLabel : positive
}

/** Decimal degrees, degrees-minutes-seconds, and degrees-decimal-minutes. */
export function formatCoordinate(lat: number, lng: number, format: CoordFormat) {
  if (format === 'dd') {
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`
  }

  const latParts = splitDegrees(lat)
  const lngParts = splitDegrees(lng)
  const latH = hemisphere(latParts.negative, 'N', 'S')
  const lngH = hemisphere(lngParts.negative, 'E', 'W')

  if (format === 'dms') {
    const latText = `${latParts.degrees}° ${pad(latParts.minutes, 2)}' ${latParts.seconds.toFixed(2)}" ${latH}`
    const lngText = `${lngParts.degrees}° ${pad(lngParts.minutes, 2)}' ${lngParts.seconds.toFixed(2)}" ${lngH}`
    return `${latText}, ${lngText}`
  }

  const latText = `${latParts.degrees}° ${latParts.minutesFloat.toFixed(4)}' ${latH}`
  const lngText = `${lngParts.degrees}° ${lngParts.minutesFloat.toFixed(4)}' ${lngH}`
  return `${latText}, ${lngText}`
}
