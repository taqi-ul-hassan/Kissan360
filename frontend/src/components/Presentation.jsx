import React, { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sprout, Play, RotateCcw, ArrowRight } from "lucide-react";
import "../styles/presentation.css";

const source = window.KISSAN360_CONFIG?.introVideo || import.meta.env.VITE_INTRO_VIDEO_URL || "/media/kissan360-intro.mp4";

/** Playback starts only after a click. The captioned visual edit is included with the application. */
export default function Presentation() {
  const video = useRef(null);
  const [message, setMessage] = useState("");
  const [played, setPlayed] = useState(false);
  const navigate = useNavigate();
  const finish = () => {
    localStorage.setItem("kissan360.introSeen", "1");
    navigate("/");
  };
  async function play(replay = false) {
    setMessage("");
    if (replay) video.current.currentTime = 0;
    setPlayed(true);
    try { await video.current.play(); }
    catch { setMessage("The introduction could not be played. Add the video file or check the configured video URL."); }
  }
  return (
    <main className="presentation-page">
      <header className="presentation-header"><Link to="/" className="presentation-brand"><Sprout aria-hidden="true" /> Kissan360</Link><button type="button" onClick={finish} className="presentation-skip">Skip introduction <ArrowRight size={18}/></button></header>
      <div className="presentation-body">
        <div className="presentation-heading"><p className="presentation-kicker">A story from the field</p><h1>Smarter Farming.<br/><span>Better Decisions.</span></h1><p>A short introduction to Kissan360 and the people it is designed to support.</p></div>
        <section className="presentation-player" aria-label="Kissan360 introduction video">
          <video ref={video} controls preload="none" playsInline onError={() => setMessage("The introduction video is unavailable. Add the MP4 file or configure its URL to enable playback.")}>
            <source src={source} type="video/mp4" />
            <track kind="subtitles" src="/media/intro-en.vtt" srcLang="en" label="English" default />
            <track kind="subtitles" src="/media/intro-ur.vtt" srcLang="ur" label="اردو" />
            Your browser does not support video playback.
          </video>
          {!played && <div className="presentation-overlay"><button onClick={() => play()} className="presentation-play"><Play fill="currentColor" size={20} /> Play introduction</button><p>Sound begins only when you play the video.</p></div>}
        </section>
        {message && <p role="alert" className="presentation-error">{message}</p>}
        <div className="presentation-actions"><button onClick={() => play(true)} className="presentation-replay"><RotateCcw size={18}/> Replay</button><button onClick={finish} className="presentation-enter">Continue to Kissan360 <ArrowRight size={18}/></button></div>
        <p className="presentation-note">English and Urdu subtitles can be selected in the video controls. This visual introduction has Urdu synthetic narration. Choose English or Urdu subtitles in the video controls.</p>
      </div>
    </main>
  );
}


