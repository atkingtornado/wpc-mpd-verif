/**
 * useFlowTop hook
 *
 * Tracks the viewport-relative top (in px) of an in-flow anchor element.
 *
 * Attach the returned ref to a zero-height element placed where content begins
 * in normal document flow, then use the returned `top` to position a fixed /
 * floating overlay directly below the preceding flow content. The value is
 * recomputed on window resize and on any document body layout change (e.g. when
 * alert bars appear or the viewport rotates).
 *
 * @param {boolean} [active=true] - When false, measurement is skipped (useful when
 *   the overlay is not currently rendered). Re-measures when this flips to true.
 * @returns {[React.RefObject, number]} Tuple of [anchorRef, top].
 */

import { useState, useLayoutEffect, useRef } from 'react'

const useFlowTop = (active = true) => {
    const ref = useRef(null)
    const [top, setTop] = useState(0)

    useLayoutEffect(() => {
        if (!active) {
            return undefined
        }
        const update = () => {
            if (ref.current) {
                setTop(ref.current.getBoundingClientRect().top)
            }
        }
        update()
        const resizeObserver = new ResizeObserver(update)
        resizeObserver.observe(document.body)
        window.addEventListener('resize', update)
        return () => {
            resizeObserver.disconnect()
            window.removeEventListener('resize', update)
        }
    }, [active])

    return [ref, top]
}

export default useFlowTop
