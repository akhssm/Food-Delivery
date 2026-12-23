import React, { useState } from 'react'
import './AppDownload.css'
import { assets } from '../../assets/assets'
import { CloseIcon } from '../Icons/Icons'

const AppDownload = () => {
  const [selectedStore, setSelectedStore] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div className='app-download' id='app-download'>
      <span className="app-download-badge">Mobile Experience</span>
      <p>For Better Experience Download <br /> Tomato App</p>
      <span className="app-download-sub">Order faster, reorder favourites in one tap, and get live delivery updates.</span>
      <div className="app-download-platforms">
        <button
          type="button"
          className="app-store-btn"
          onClick={() => { setCopied(false); setSelectedStore('Google Play'); }}
          aria-label="Get it on Google Play"
        >
          <img src={assets.play_store} alt="Get it on Google Play" />
        </button>
        <button
          type="button"
          className="app-store-btn"
          onClick={() => { setCopied(false); setSelectedStore('App Store'); }}
          aria-label="Download on the App Store"
        >
          <img src={assets.app_store} alt="Download on the App Store" />
        </button>
      </div>

      {selectedStore && (
        <div className="app-modal-backdrop" onClick={() => setSelectedStore(null)}>
          <div className="app-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="app-modal-close"
              onClick={() => setSelectedStore(null)}
              aria-label="Close app preview"
            >
              <CloseIcon size={16} />
            </button>

            <span className="app-modal-pill">Tomato Mobile • {selectedStore}</span>
            <h3>Order Faster on Mobile</h3>
            <p className="app-modal-desc">
              Scan the QR code below or copy the instant web app link to add Tomato directly to your phone&apos;s home screen.
            </p>

            <div className="app-modal-qr" aria-label="QR code preview">
              <svg width="110" height="110" viewBox="0 0 100 100" fill="none" aria-hidden="true">
                <rect x="6" y="6" width="28" height="28" rx="4" stroke="#262626" strokeWidth="6" />
                <rect x="14" y="14" width="12" height="12" fill="#ff6347" />
                <rect x="66" y="6" width="28" height="28" rx="4" stroke="#262626" strokeWidth="6" />
                <rect x="74" y="14" width="12" height="12" fill="#ff6347" />
                <rect x="6" y="66" width="28" height="28" rx="4" stroke="#262626" strokeWidth="6" />
                <rect x="14" y="74" width="12" height="12" fill="#ff6347" />
                <rect x="44" y="10" width="8" height="8" fill="#262626" />
                <rect x="44" y="24" width="12" height="8" fill="#262626" />
                <rect x="10" y="44" width="12" height="8" fill="#262626" />
                <rect x="30" y="44" width="14" height="14" fill="#ff6347" />
                <rect x="52" y="44" width="14" height="8" fill="#262626" />
                <rect x="74" y="44" width="18" height="8" fill="#262626" />
                <rect x="44" y="66" width="12" height="12" fill="#262626" />
                <rect x="64" y="66" width="12" height="10" fill="#ff6347" />
                <rect x="82" y="66" width="12" height="18" fill="#262626" />
                <rect x="62" y="84" width="14" height="10" fill="#262626" />
              </svg>
              <span>{selectedStore} • v2.4 Ready</span>
            </div>

            <div className="app-modal-actions">
              <button type="button" className="app-modal-copy-btn" onClick={handleCopyLink}>
                {copied ? 'Link Copied ✓' : 'Copy Instant App Link'}
              </button>
              <button type="button" className="app-modal-done-btn" onClick={() => setSelectedStore(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AppDownload
