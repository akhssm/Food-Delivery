import React from 'react'
import './AppDownload.css'
import { assets } from '../../assets/assets'

const AppDownload = () => {
  return (
    <div className='app-download' id='app-download'>
      <span className="app-download-badge">Mobile Experience</span>
      <p>For Better Experience Download <br /> Tomato App</p>
      <span className="app-download-sub">Order faster, reorder favourites in one tap, and get live delivery updates.</span>
      <div className="app-download-platforms">
        <img src={assets.play_store} alt="Get it on Google Play" />
        <img src={assets.app_store} alt="Download on the App Store" />
      </div>
    </div>
  )
}

export default AppDownload
