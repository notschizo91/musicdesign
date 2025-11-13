// YouTube URL parsing utilities

export interface PlaylistInfo {
  playlistId?: string
  videoId?: string
}

export const parseYouTubeUrl = (url: string): PlaylistInfo | null => {
  try {
    const urlObj = new URL(url)
    const params = new URLSearchParams(urlObj.search)

    const playlistId = params.get('list')
    const videoId = params.get('v')

    if (playlistId || videoId) {
      return { playlistId: playlistId || undefined, videoId: videoId || undefined }
    }

    return null
  } catch (e) {
    return null
  }
}

export const extractPlaylistId = (url: string): string | null => {
  const info = parseYouTubeUrl(url)
  return info?.playlistId || null
}

export const extractVideoId = (url: string): string | null => {
  const info = parseYouTubeUrl(url)
  return info?.videoId || null
}
