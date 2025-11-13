import { useEffect, useRef, useState } from 'react'
import ThreeScene from './ThreeScene'
import ThreeSceneAlgorithmic from './ThreeSceneAlgorithmic'
import YouTubePlayer from './YouTubePlayer'
import { extractPlaylistId, extractVideoId } from '../utils/youtube'

type VisualizerMode = 'upload' | 'youtube'

const AudioVisualizer = () => {
  const [mode, setMode] = useState<VisualizerMode>('upload')
  const [isPlaying, setIsPlaying] = useState(false)
  const [audioData, setAudioData] = useState<Uint8Array>(new Uint8Array(0))
  const [bassLevel, setBassLevel] = useState(0)
  const [midLevel, setMidLevel] = useState(0)
  const [highLevel, setHighLevel] = useState(0)

  // YouTube state
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [playlistId, setPlaylistId] = useState<string | undefined>()
  const [videoId, setVideoId] = useState<string | undefined>()
  const [ytPlayerReady, setYtPlayerReady] = useState(false)
  const ytPlayerRef = useRef<any>(null)

  // Audio upload state
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null)
  const audioElementRef = useRef<HTMLAudioElement | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Reset YouTube mode
    setMode('upload')
    setPlaylistId(undefined)
    setVideoId(undefined)
    setIsPlaying(false)

    const url = URL.createObjectURL(file)

    if (audioElementRef.current) {
      audioElementRef.current.src = url
    } else {
      const audio = new Audio(url)
      audio.crossOrigin = "anonymous"
      audioElementRef.current = audio
    }

    initAudioContext()
  }

  const handleYoutubeSubmit = () => {
    if (!youtubeUrl.trim()) return

    const pId = extractPlaylistId(youtubeUrl)
    const vId = extractVideoId(youtubeUrl)

    if (pId || vId) {
      setMode('youtube')
      setPlaylistId(pId || undefined)
      setVideoId(vId || undefined)
      setIsPlaying(false)
      setYtPlayerReady(false)

      // Stop local audio if playing
      if (audioElementRef.current) {
        audioElementRef.current.pause()
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    } else {
      alert('Invalid YouTube URL. Please paste a valid YouTube video or playlist URL.')
    }
  }

  const initAudioContext = () => {
    if (!audioElementRef.current) return

    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext()
      analyserRef.current = audioContextRef.current.createAnalyser()
      analyserRef.current.fftSize = 2048
      analyserRef.current.smoothingTimeConstant = 0.8

      sourceRef.current = audioContextRef.current.createMediaElementSource(audioElementRef.current)
      sourceRef.current.connect(analyserRef.current)
      analyserRef.current.connect(audioContextRef.current.destination)
    }
  }

  const togglePlayPause = () => {
    if (mode === 'upload') {
      if (!audioElementRef.current) return

      if (isPlaying) {
        audioElementRef.current.pause()
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current)
        }
      } else {
        audioElementRef.current.play()
        if (audioContextRef.current?.state === 'suspended') {
          audioContextRef.current.resume()
        }
        analyzeAudio()
      }
      setIsPlaying(!isPlaying)
    } else if (mode === 'youtube' && ytPlayerRef.current) {
      if (isPlaying) {
        ytPlayerRef.current.pauseVideo()
        setIsPlaying(false)
      } else {
        ytPlayerRef.current.playVideo()
        setIsPlaying(true)
      }
    }
  }

  const handleNextTrack = () => {
    if (mode === 'youtube' && ytPlayerRef.current) {
      ytPlayerRef.current.nextVideo()
    }
  }

  const handlePrevTrack = () => {
    if (mode === 'youtube' && ytPlayerRef.current) {
      ytPlayerRef.current.previousVideo()
    }
  }

  const analyzeAudio = () => {
    if (!analyserRef.current) return

    const bufferLength = analyserRef.current.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)
    analyserRef.current.getByteFrequencyData(dataArray)

    const bass = dataArray.slice(0, 40)
    const mid = dataArray.slice(40, 150)
    const high = dataArray.slice(150, 255)

    const avgBass = bass.reduce((a, b) => a + b, 0) / bass.length / 255
    const avgMid = mid.reduce((a, b) => a + b, 0) / mid.length / 255
    const avgHigh = high.reduce((a, b) => a + b, 0) / high.length / 255

    setBassLevel(avgBass)
    setMidLevel(avgMid)
    setHighLevel(avgHigh)
    setAudioData(dataArray)

    animationFrameRef.current = requestAnimationFrame(analyzeAudio)
  }

  const handleYouTubeReady = () => {
    setYtPlayerReady(true)
    // Get player reference from the hidden YouTube player
    const iframe = document.getElementById('youtube-player')
    if (iframe && (window as any).YT) {
      // Store reference to the player
      setTimeout(() => {
        const players = (window as any).YT.get('youtube-player')
        if (players) {
          ytPlayerRef.current = players
        }
      }, 500)
    }
  }

  const handleYouTubeStateChange = (state: number) => {
    // 1 = playing, 2 = paused, 0 = ended
    if (state === 1) {
      setIsPlaying(true)
    } else if (state === 2 || state === 0) {
      setIsPlaying(false)
    }
  }

  useEffect(() => {
    // When YouTube player iframe is created, get reference to it
    if (mode === 'youtube' && ytPlayerReady) {
      const checkPlayer = setInterval(() => {
        if ((window as any).YT && (window as any).YT.get) {
          const player = (window as any).YT.get('youtube-player')
          if (player) {
            ytPlayerRef.current = player
            clearInterval(checkPlayer)
          }
        }
      }, 100)

      return () => clearInterval(checkPlayer)
    }
  }, [mode, ytPlayerReady])

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [])

  return (
    <div className="visualizer-container">
      <div className="glitch-overlay"></div>

      {/* Three.js 3D Scene - Choose based on mode */}
      {mode === 'upload' ? (
        <ThreeScene
          audioData={audioData}
          bassLevel={bassLevel}
          midLevel={midLevel}
          highLevel={highLevel}
          isPlaying={isPlaying}
        />
      ) : (
        <ThreeSceneAlgorithmic isPlaying={isPlaying} intensity={0.8} />
      )}

      {/* Hidden YouTube Player */}
      {mode === 'youtube' && (playlistId || videoId) && (
        <YouTubePlayer
          playlistId={playlistId}
          videoId={videoId}
          onReady={handleYouTubeReady}
          onStateChange={handleYouTubeStateChange}
        />
      )}

      {/* Controls */}
      <div className="controls">
        <div className="control-panel">
          <h1 className="title glitch" data-text="CYBERPUNK VISUALIZER">
            CYBERPUNK VISUALIZER
          </h1>

          {/* Mode Selector */}
          <div className="mode-selector">
            <button
              className={`mode-button ${mode === 'upload' ? 'active' : ''}`}
              onClick={() => setMode('upload')}
            >
              LOCAL AUDIO
            </button>
            <button
              className={`mode-button ${mode === 'youtube' ? 'active' : ''}`}
              onClick={() => setMode('youtube')}
            >
              YOUTUBE
            </button>
          </div>

          {/* Upload Mode */}
          {mode === 'upload' && (
            <div className="button-group">
              <label className="upload-button cyber-button">
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                />
                <span>UPLOAD TRACK</span>
              </label>

              {audioElementRef.current && (
                <button className="cyber-button" onClick={togglePlayPause}>
                  {isPlaying ? '⏸ PAUSE' : '▶ PLAY'}
                </button>
              )}
            </div>
          )}

          {/* YouTube Mode */}
          {mode === 'youtube' && (
            <>
              <div className="youtube-input-group">
                <input
                  type="text"
                  className="youtube-input"
                  placeholder="Paste YouTube URL or Playlist..."
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleYoutubeSubmit()}
                />
                <button className="cyber-button" onClick={handleYoutubeSubmit}>
                  LOAD
                </button>
              </div>

              {ytPlayerReady && (
                <div className="button-group">
                  <button className="cyber-button" onClick={handlePrevTrack}>
                    ⏮ PREV
                  </button>
                  <button className="cyber-button" onClick={togglePlayPause}>
                    {isPlaying ? '⏸ PAUSE' : '▶ PLAY'}
                  </button>
                  <button className="cyber-button" onClick={handleNextTrack}>
                    NEXT ⏭
                  </button>
                </div>
              )}

              {mode === 'youtube' && ytPlayerReady && (
                <div className="youtube-notice">
                  <p>🎵 Algorithmic Visualization Mode</p>
                  <p className="notice-sub">
                    (YouTube audio cannot be analyzed due to browser restrictions)
                  </p>
                </div>
              )}
            </>
          )}

          {/* Audio Levels Display - Only for upload mode */}
          {mode === 'upload' && isPlaying && (
            <div className="audio-levels">
              <div className="level-bar">
                <label>BASS</label>
                <div className="bar">
                  <div
                    className="fill bass-fill"
                    style={{ width: `${bassLevel * 100}%` }}
                  />
                </div>
              </div>
              <div className="level-bar">
                <label>MID</label>
                <div className="bar">
                  <div
                    className="fill mid-fill"
                    style={{ width: `${midLevel * 100}%` }}
                  />
                </div>
              </div>
              <div className="level-bar">
                <label>HIGH</label>
                <div className="bar">
                  <div
                    className="fill high-fill"
                    style={{ width: `${highLevel * 100}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Scanlines Effect */}
      <div className="scanlines"></div>
    </div>
  )
}

export default AudioVisualizer
