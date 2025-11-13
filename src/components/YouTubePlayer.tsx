import { useEffect, useRef } from 'react'
import type { YT } from '../types/youtube'

interface YouTubePlayerProps {
  playlistId?: string
  videoId?: string
  onReady?: () => void
  onStateChange?: (state: number) => void
  onError?: () => void
}

declare global {
  interface Window {
    YT: any
    onYouTubeIframeAPIReady?: () => void
  }
}

const YouTubePlayer = ({ playlistId, videoId, onReady, onStateChange, onError }: YouTubePlayerProps) => {
  const playerRef = useRef<YT.Player | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!playlistId && !videoId) return

    const initPlayer = () => {
      if (!window.YT || !window.YT.Player) {
        setTimeout(initPlayer, 100)
        return
      }

      if (playerRef.current) {
        playerRef.current.destroy()
      }

      const playerVars: any = {
        autoplay: 0,
        controls: 1,
        rel: 0,
        showinfo: 0,
        modestbranding: 1,
        enablejsapi: 1,
      }

      if (playlistId) {
        playerVars.list = playlistId
        playerVars.listType = 'playlist'
      }

      playerRef.current = new window.YT.Player('youtube-player', {
        height: '0',
        width: '0',
        videoId: videoId,
        playerVars,
        events: {
          onReady: (event: any) => {
            console.log('YouTube player ready')
            if (onReady) onReady()
          },
          onStateChange: (event: any) => {
            console.log('YouTube state changed:', event.data)
            if (onStateChange) onStateChange(event.data)
          },
          onError: (event: any) => {
            console.error('YouTube player error:', event.data)
            if (onError) onError()
          },
        },
      })
    }

    if (window.YT && window.YT.Player) {
      initPlayer()
    } else {
      window.onYouTubeIframeAPIReady = initPlayer
    }

    return () => {
      if (playerRef.current) {
        playerRef.current.destroy()
        playerRef.current = null
      }
    }
  }, [playlistId, videoId])

  return (
    <div ref={containerRef} style={{ position: 'absolute', left: '-9999px' }}>
      <div id="youtube-player"></div>
    </div>
  )
}

export default YouTubePlayer

export const useYouTubePlayer = () => {
  const playerRef = useRef<any>(null)

  const play = () => {
    if (playerRef.current) {
      playerRef.current.playVideo()
    }
  }

  const pause = () => {
    if (playerRef.current) {
      playerRef.current.pauseVideo()
    }
  }

  const next = () => {
    if (playerRef.current) {
      playerRef.current.nextVideo()
    }
  }

  const previous = () => {
    if (playerRef.current) {
      playerRef.current.previousVideo()
    }
  }

  const getPlayer = () => playerRef.current

  const setPlayer = (player: any) => {
    playerRef.current = player
  }

  return { play, pause, next, previous, getPlayer, setPlayer }
}
