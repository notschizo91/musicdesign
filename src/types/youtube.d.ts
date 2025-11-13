// YouTube IFrame Player API types
declare global {
  interface Window {
    YT: typeof YT
    onYouTubeIframeAPIReady: () => void
  }
}

export interface YT {
  Player: {
    new (elementId: string, options: YT.PlayerOptions): YT.Player
  }
  PlayerState: {
    UNSTARTED: -1
    ENDED: 0
    PLAYING: 1
    PAUSED: 2
    BUFFERING: 3
    CUED: 5
  }
  ready(callback: () => void): void
}

export namespace YT {
  interface PlayerOptions {
    height?: string
    width?: string
    videoId?: string
    playerVars?: PlayerVars
    events?: Events
  }

  interface PlayerVars {
    autoplay?: 0 | 1
    controls?: 0 | 1
    rel?: 0 | 1
    showinfo?: 0 | 1
    modestbranding?: 0 | 1
    loop?: 0 | 1
    playlist?: string
    enablejsapi?: 0 | 1
  }

  interface Events {
    onReady?: (event: PlayerEvent) => void
    onStateChange?: (event: OnStateChangeEvent) => void
    onError?: (event: PlayerEvent) => void
  }

  interface Player {
    playVideo(): void
    pauseVideo(): void
    stopVideo(): void
    seekTo(seconds: number, allowSeekAhead: boolean): void
    nextVideo(): void
    previousVideo(): void
    mute(): void
    unMute(): void
    isMuted(): boolean
    setVolume(volume: number): void
    getVolume(): number
    getPlayerState(): number
    getCurrentTime(): number
    getDuration(): number
    getVideoUrl(): string
    getPlaylist(): string[]
    getPlaylistIndex(): number
    loadVideoById(videoId: string): void
    cuePlaylist(playlist: string | string[]): void
    loadPlaylist(playlist: string | string[], index?: number): void
    destroy(): void
  }

  interface PlayerEvent {
    target: Player
  }

  interface OnStateChangeEvent extends PlayerEvent {
    data: number
  }
}

export {}
