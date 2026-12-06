import { useEffect, useRef, useState } from 'react'

type LocalAsset = { name: string; url: string }
const MAX_IMAGES = 6
const MAX_IMAGE_BYTES = 8 * 1024 * 1024
const MAX_AUDIO_BYTES = 20 * 1024 * 1024

/** Browser-local media intake: the visitor decides what to load. No file is uploaded. */
export function MediaDock() {
  const [open, setOpen] = useState(false)
  const [images, setImages] = useState<LocalAsset[]>([])
  const [audio, setAudio] = useState<LocalAsset | null>(null)
  const [message, setMessage] = useState('')
  const audioRef = useRef<HTMLAudioElement>(null)
  const urls = useRef(new Set<string>())

  const makeUrl = (file: File) => {
    const url = URL.createObjectURL(file)
    urls.current.add(url)
    return url
  }
  const release = (url: string) => {
    URL.revokeObjectURL(url)
    urls.current.delete(url)
  }
  useEffect(() => () => {
    urls.current.forEach(url => URL.revokeObjectURL(url))
    urls.current.clear()
  }, [])

  const addImages = (files: FileList | null) => {
    if (!files) return
    const candidates = [...files].filter(file => file.type.startsWith('image/'))
    if (candidates.length === 0) { setMessage('Selecciona uno o más archivos de imagen.'); return }
    const accepted = candidates.filter(file => file.size <= MAX_IMAGE_BYTES)
    const available = Math.max(0, MAX_IMAGES - images.length)
    const selected = accepted.slice(0, available)
    try {
      const next = selected.map(file => ({ name: file.name, url: makeUrl(file) }))
      setImages(old => [...old, ...next])
      setMessage(candidates.length !== accepted.length
        ? `Se omitieron imágenes mayores de 8 MB. Máximo ${MAX_IMAGES} imágenes.`
        : selected.length !== accepted.length
          ? `Se alcanzó el límite de ${MAX_IMAGES} imágenes.`
          : '')
    } catch {
      setMessage('El navegador no pudo abrir uno de los archivos locales.')
    }
  }
  const removeImage = (asset: LocalAsset) => {
    release(asset.url)
    setImages(old => old.filter(item => item.url !== asset.url))
  }
  const addAudio = (file: File | null) => {
    if (!file) return
    if (!file.type.startsWith('audio/')) { setMessage('Elige un archivo de audio.'); return }
    if (file.size > MAX_AUDIO_BYTES) { setMessage('El audio supera el límite local de 20 MB.'); return }
    try {
      const url = makeUrl(file)
      if (audio) release(audio.url)
      setAudio({ name: file.name, url })
      setMessage('')
    } catch {
      setMessage('El navegador no pudo abrir este audio local.')
    }
  }
  const removeAudio = () => {
    audioRef.current?.pause()
    if (audio) release(audio.url)
    setAudio(null)
  }

  return <aside className="media-dock">
    <button className="media-trigger" onClick={() => setOpen(!open)} aria-expanded={open}>◇ ASSET DOCK · LOCAL</button>
    {open && <div className="media-panel">
      <header><b>VISUAL / MUSIC / VOICE</b><button onClick={() => setOpen(false)} aria-label="cerrar">×</button></header>
      <p>Zona privada de prueba: los archivos permanecen en este navegador y no se suben a ninguna plataforma. Límites: 6 imágenes de hasta 8 MB y 1 audio de hasta 20 MB.</p>
      {message && <p className="media-message" role="status" aria-live="polite">{message}</p>}
      <label className="drop"><input type="file" accept="image/*" multiple onChange={event => { addImages(event.target.files); event.currentTarget.value = '' }}/><span>+ CARGAR FOTOS / ARTE</span></label>
      {images.length > 0 && <div className="thumbs">{images.map((image, index) => <figure key={image.url}><img src={image.url} alt={`Asset local ${index + 1}: ${image.name}`}/><button onClick={() => removeImage(image)} aria-label={`Retirar ${image.name}`}>×</button></figure>)}</div>}
      <label className="drop"><input type="file" accept="audio/*" onChange={event => { addAudio(event.target.files?.[0] || null); event.currentTarget.value = '' }}/><span>+ PROBAR CANCIÓN / VOZ</span></label>
      {audio && <div className="audio-local"><small>{audio.name}</small><audio ref={audioRef} controls src={audio.url}/><button onClick={removeAudio}>RETIRAR</button></div>}
    </div>}
  </aside>
}
