import { useEffect, useId, useRef, useState } from 'react'
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode'
import { Camera, X, Keyboard } from 'lucide-react'

function playBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(1180, ctx.currentTime)
    gain.gain.setValueAtTime(0.14, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.12)
  } catch {
    // ignore audio restrictions
  }
}

export default function BarcodeScannerModal({ onDetected, onClose, title = 'สแกนบาร์โค้ดด้วยกล้อง' }) {
  const readerId = useId().replace(/:/g, '')
  const scannerRef = useRef(null)
  const detectedRef = useRef(false)
  const [status, setStatus] = useState('กำลังเปิดกล้อง...')
  const [error, setError] = useState('')
  const [manualCode, setManualCode] = useState('')

  useEffect(() => {
    let active = true
    const elementId = `barcode-reader-${readerId}`
    const html5QrCode = new Html5Qrcode(elementId, {
      formatsToSupport: [
        Html5QrcodeSupportedFormats.EAN_13,
        Html5QrcodeSupportedFormats.EAN_8,
        Html5QrcodeSupportedFormats.UPC_A,
        Html5QrcodeSupportedFormats.UPC_E,
        Html5QrcodeSupportedFormats.CODE_128,
        Html5QrcodeSupportedFormats.CODE_39,
        Html5QrcodeSupportedFormats.QR_CODE,
      ],
      verbose: false,
    })
    scannerRef.current = html5QrCode

    async function startCamera() {
      try {
        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 260, height: 150 },
            aspectRatio: 1.5,
          },
          decodedText => {
            if (!active || detectedRef.current) return
            const code = String(decodedText || '').trim()
            if (!code) return
            detectedRef.current = true
            playBeep()
            html5QrCode.stop().catch(() => {}).finally(() => {
              onDetected(code)
            })
          },
          () => {}
        )
        if (active) setStatus('นำบาร์โค้ดมาวางให้อยู่ในกรอบ')
      } catch (err) {
        if (!active) return
        setError('ไม่สามารถเปิดกล้องได้ (อาจไม่ได้อนุญาตสิทธิ์กล้อง หรืออุปกรณ์ไม่มีกล้อง) สามารถพิมพ์รหัสบาร์โค้ดด้านล่างแทนได้ครับ')
        setStatus('')
      }
    }

    startCamera()

    return () => {
      active = false
      if (scannerRef.current) {
        const inst = scannerRef.current
        scannerRef.current = null
        if (inst.isScanning) {
          inst.stop().catch(() => {}).finally(() => inst.clear().catch(() => {}))
        } else {
          inst.clear().catch(() => {})
        }
      }
    }
  }, [readerId, onDetected])

  function handleManualSubmit(e) {
    e.preventDefault()
    const code = manualCode.trim()
    if (!code) return
    playBeep()
    onDetected(code)
  }

  return (
    <div className="pos-modal-backdrop" onClick={onClose}>
      <div className="pos-modal pos-scanner-modal" onClick={e => e.stopPropagation()}>
        <div className="pos-modal-hd">
          <div className="pos-modal-title">
            <Camera size={20} />
            <span>{title}</span>
          </div>
          <button type="button" className="pos-icon-btn" onClick={onClose} aria-label="ปิด">
            <X size={20} />
          </button>
        </div>

        <div className="pos-scanner-body">
          <div id={`barcode-reader-${readerId}`} className="pos-scanner-viewport" />
          {status && <div className="pos-scanner-status">{status}</div>}
          {error && <div className="pos-alert warn">{error}</div>}

          <form onSubmit={handleManualSubmit} className="pos-manual-barcode">
            <div className="pos-input-icon">
              <Keyboard size={16} />
              <input
                type="text"
                placeholder="หรือพิมพ์/ยิงรหัสบาร์โค้ดตรงนี้แล้วกด Enter"
                value={manualCode}
                onChange={e => setManualCode(e.target.value)}
                autoFocus
              />
            </div>
            <button type="submit" className="pos-btn pos-btn-primary">
              ตกลง
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
