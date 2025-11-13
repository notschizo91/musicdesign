import { useEffect, useRef, useState } from 'react'
import ThreeScene from './ThreeScene'

const AudioVisualizer = () => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [audioData, setAudioData] = useState<Uint8Array>(new Uint8Array(0))
  const [bassLevel, setBassLevel] = useState(0)
  const [midLevel, setMidLevel] = useState(0)
  const [highLevel, setHighLevel] = useState(0)

  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null)
  const audioElementRef = useRef<HTMLAudioElement | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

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
  }

  const analyzeAudio = () => {
    if (!analyserRef.current) return

    const bufferLength = analyserRef.current.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)
    analyserRef.current.getByteFrequencyData(dataArray)

    // Calculate frequency bands for phonk/techno (bass-heavy music)
    const bass = dataArray.slice(0, 40) // 0-300Hz - deep bass
    const mid = dataArray.slice(40, 150) // 300-1500Hz - mids
    const high = dataArray.slice(150, 255) // 1500Hz+ - highs

    const avgBass = bass.reduce((a, b) => a + b, 0) / bass.length / 255
    const avgMid = mid.reduce((a, b) => a + b, 0) / mid.length / 255
    const avgHigh = high.reduce((a, b) => a + b, 0) / high.length / 255

    setBassLevel(avgBass)
    setMidLevel(avgMid)
    setHighLevel(avgHigh)
    setAudioData(dataArray)

    animationFrameRef.current = requestAnimationFrame(analyzeAudio)
  }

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

      {/* Three.js 3D Scene */}
      <ThreeScene
        audioData={audioData}
        bassLevel={bassLevel}
        midLevel={midLevel}
        highLevel={highLevel}
        isPlaying={isPlaying}
      />

      {/* Controls */}
      <div className="controls">
        <div className="control-panel">
          <h1 className="title glitch" data-text="CYBERPUNK VISUALIZER">
            CYBERPUNK VISUALIZER
          </h1>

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
              <button
                className="cyber-button"
                onClick={togglePlayPause}
              >
                {isPlaying ? '⏸ PAUSE' : '▶ PLAY'}
              </button>
            )}
          </div>

          {/* Audio Levels Display */}
          {isPlaying && (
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
