import { useState } from 'react'

export default function ProductImage({ src, alt, emoji = '🏪', imgClassName = '', emojiClassName = '' }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return <span className={emojiClassName}>{emoji}</span>
  }

  return (
    <img
      src={src}
      alt={alt}
      className={imgClassName}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}
