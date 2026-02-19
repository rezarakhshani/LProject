import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import './App.css'

function App() {
  const [message, setMessage] = useState('Will you be my Valentine?')

  const stageRef = useRef<HTMLDivElement | null>(null)
  const yesButtonRef = useRef<HTMLButtonElement | null>(null)
  const noAnchorRef = useRef<HTMLButtonElement | null>(null)
  const noButtonRef = useRef<HTMLButtonElement | null>(null)

  const edgePadding = 12

  const [noPos, setNoPos] = useState<{ left: number; top: number } | null>(null)

  const clamp = useMemo(
    () =>
      (value: number, min: number, max: number) =>
        Math.min(max, Math.max(min, value)),
    [],
  )

  function getBounds() {
    const stage = stageRef.current
    const yesBtn = yesButtonRef.current
    const noAnchor = noAnchorRef.current
    const noBtn = noButtonRef.current
    if (!stage || !yesBtn || !noAnchor || !noBtn) return null

    const stageRect = stage.getBoundingClientRect()
    const yesRect = yesBtn.getBoundingClientRect()
    const noAnchorRect = noAnchor.getBoundingClientRect()
    const btnRect = noBtn.getBoundingClientRect()

    const minLeft = edgePadding
    const minTop = edgePadding
    const maxLeft = Math.max(minLeft, stageRect.width - btnRect.width - edgePadding)
    const maxTop = Math.max(minTop, stageRect.height - btnRect.height - edgePadding)

    return { stageRect, yesRect, noAnchorRect, btnRect, minLeft, minTop, maxLeft, maxTop }
  }

  function moveNoRandomly() {
    const b = getBounds()
    if (!b) return

    // Try a few samples so it doesn't "barely move".
    for (let i = 0; i < 6; i++) {
      const left = b.minLeft + Math.random() * (b.maxLeft - b.minLeft)
      const top = b.minTop + Math.random() * (b.maxTop - b.minTop)

      if (!noPos || Math.hypot(left - noPos.left, top - noPos.top) > 48) {
        setNoPos({ left, top })
        return
      }
    }

    setNoPos({
      left: b.minLeft + Math.random() * (b.maxLeft - b.minLeft),
      top: b.minTop + Math.random() * (b.maxTop - b.minTop),
    })
  }

  function onNoPointerDown(e: React.PointerEvent<HTMLButtonElement>) {
    // On touch/mobile there is no hover; dodge the tap and cancel it.
    moveNoRandomly()
    e.preventDefault()
    e.stopPropagation()
  }

  function onNoClick(e: React.MouseEvent<HTMLButtonElement>) {
    // Extra safety: prevent keyboard/click activation.
    e.preventDefault()
    e.stopPropagation()
  }

  function placeNoNearButtons() {
    const b = getBounds()
    if (!b) return

    const desiredLeft = b.noAnchorRect.left - b.stageRect.left
    const desiredTop = b.noAnchorRect.top - b.stageRect.top

    setNoPos((prev) => {
      const current = prev ?? { left: desiredLeft, top: desiredTop }
      return {
        left: clamp(current.left, b.minLeft, b.maxLeft),
        top: clamp(current.top, b.minTop, b.maxTop),
      }
    })
  }

  useLayoutEffect(() => {
    placeNoNearButtons()
    window.addEventListener('resize', placeNoNearButtons)
    return () => window.removeEventListener('resize', placeNoNearButtons)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div ref={stageRef} className="stage">
      <h1 className="headline">{message}</h1>

      <div className="actions">
        <button
          ref={yesButtonRef}
          className="yesButton"
          onClick={() => setMessage('I love you Tara ❤️‍🔥')}
        >
          Yes
        </button>

        {/* Placeholder so Yes+No are centered as a pair */}
        <button
          ref={noAnchorRef}
          className="noButton noAnchor"
          type="button"
          tabIndex={-1}
          aria-hidden="true"
        >
          No
        </button>
      </div>

      <button
        ref={noButtonRef}
        className="noButton floating"
        type="button"
        style={noPos ? { left: noPos.left, top: noPos.top } : undefined}
        onPointerEnter={moveNoRandomly}
        onPointerDown={onNoPointerDown}
        onClick={onNoClick}
      >
        No
      </button>
    </div>
  )
}

export default App
