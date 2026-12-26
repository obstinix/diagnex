/** The petal heart: a small petal leaning on a large one. The gap is part of the shape, so it works on any background. */
export const PETALS = {
  small: 'M23.16 54.33C10.64 45.21 4 35.98 4 25.5C4 15 11.5 8 20.5 8C24.59 8 28.04 9.39 30.63 11.74C21.67 23.01 21.53 40.67 23.17 54.33z',
  large: 'M26 59.5C22 41 23.5 7 45 7c10 0 17 7.5 17 17.5C62 39.5 47 50.500 26 59.5z',
};
export default function Logo({ size = 28, small = '#F2A3A6', large = '#E85A5A', className }: { size?: number; small?: string; large?: string; className?: string }) {
  return <svg className={className} viewBox="0 0 66 66" width={size} height={size} aria-hidden="true"><path fill={small} d={PETALS.small} /><path fill={large} d={PETALS.large} /></svg>;
}
