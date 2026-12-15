import { Toaster } from 'react-hot-toast'

/** Toasts only — map chrome is in {@link MapBottomRightControls}. */
const HoverCoordinates = () => (
  <Toaster
    position="top-center"
    toastOptions={{
      style: {
        background: 'var(--color-surface-raised)',
        color: 'var(--color-text)',
        border: '1px solid var(--color-border)',
      },
    }}
    reverseOrder={false}
  />
)

export default HoverCoordinates
