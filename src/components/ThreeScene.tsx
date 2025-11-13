import { useEffect, useRef } from 'react'
import * as THREE from 'three'

interface ThreeSceneProps {
  audioData: Uint8Array
  bassLevel: number
  midLevel: number
  highLevel: number
  isPlaying: boolean
}

const ThreeScene = ({ audioData, bassLevel, midLevel, highLevel, isPlaying }: ThreeSceneProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const particlesRef = useRef<THREE.Points | null>(null)
  const tunnelRef = useRef<THREE.Mesh | null>(null)
  const glowSpheresRef = useRef<THREE.Group | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Scene setup
    const scene = new THREE.Scene()
    scene.fog = new THREE.Fog(0x000000, 10, 100)
    sceneRef.current = scene

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    )
    camera.position.z = 30
    cameraRef.current = camera

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setClearColor(0x000000, 1)
    containerRef.current.appendChild(renderer.domElement)
    rendererRef.current = renderer

    // Create particle system
    const particleCount = 5000
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)

    for (let i = 0; i < particleCount * 3; i += 3) {
      // Create a tunnel/vortex effect
      const angle = (i / 3) * 0.5
      const radius = Math.random() * 50 + 10
      positions[i] = Math.cos(angle) * radius
      positions[i + 1] = Math.sin(angle) * radius
      positions[i + 2] = (Math.random() - 0.5) * 100

      // Cyberpunk neon colors
      colors[i] = Math.random() * 0.5 + 0.5 // R - cyan/magenta
      colors[i + 1] = Math.random() * 0.3 // G
      colors[i + 2] = Math.random() * 0.8 + 0.2 // B - more blue
    }

    const particleGeometry = new THREE.BufferGeometry()
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    })

    const particles = new THREE.Points(particleGeometry, particleMaterial)
    scene.add(particles)
    particlesRef.current = particles

    // Create glowing tunnel rings
    const tunnelGeometry = new THREE.TorusGeometry(20, 0.5, 16, 100)
    const tunnelMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      wireframe: true,
      transparent: true,
      opacity: 0.3,
    })
    const tunnel = new THREE.Mesh(tunnelGeometry, tunnelMaterial)
    scene.add(tunnel)
    tunnelRef.current = tunnel

    // Create glow spheres that react to music
    const glowGroup = new THREE.Group()
    const sphereGeometry = new THREE.SphereGeometry(2, 32, 32)

    for (let i = 0; i < 8; i++) {
      const material = new THREE.MeshBasicMaterial({
        color: new THREE.Color().setHSL(i / 8, 1, 0.5),
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
      })
      const sphere = new THREE.Mesh(sphereGeometry, material)
      const angle = (i / 8) * Math.PI * 2
      sphere.position.x = Math.cos(angle) * 15
      sphere.position.y = Math.sin(angle) * 15
      glowGroup.add(sphere)
    }
    scene.add(glowGroup)
    glowSpheresRef.current = glowGroup

    // Add ambient light
    const ambientLight = new THREE.AmbientLight(0xff00ff, 0.3)
    scene.add(ambientLight)

    // Add point lights
    const pointLight1 = new THREE.PointLight(0x00ffff, 2, 100)
    pointLight1.position.set(0, 0, 10)
    scene.add(pointLight1)

    const pointLight2 = new THREE.PointLight(0xff00ff, 2, 100)
    pointLight2.position.set(0, 0, -10)
    scene.add(pointLight2)

    // Handle window resize
    const handleResize = () => {
      if (!cameraRef.current || !rendererRef.current) return
      cameraRef.current.aspect = window.innerWidth / window.innerHeight
      cameraRef.current.updateProjectionMatrix()
      rendererRef.current.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      renderer.dispose()
      particleGeometry.dispose()
      particleMaterial.dispose()
      tunnelGeometry.dispose()
      tunnelMaterial.dispose()
      sphereGeometry.dispose()
      containerRef.current?.removeChild(renderer.domElement)
    }
  }, [])

  useEffect(() => {
    if (!isPlaying || !sceneRef.current || !cameraRef.current || !rendererRef.current) return

    let animationId: number

    const animate = () => {
      animationId = requestAnimationFrame(animate)

      // Rotate and pulse particles based on bass
      if (particlesRef.current) {
        particlesRef.current.rotation.z += 0.001 + bassLevel * 0.01
        const positions = particlesRef.current.geometry.attributes.position.array as Float32Array

        for (let i = 0; i < positions.length; i += 3) {
          // Move particles forward creating tunnel effect
          positions[i + 2] += 0.2 + bassLevel * 2

          // Reset particles that go too far
          if (positions[i + 2] > 50) {
            positions[i + 2] = -50
          }

          // Pulse effect based on audio
          const index = Math.floor(i / 3)
          const dataIndex = Math.floor((index / positions.length * 3) * audioData.length)
          const scale = 1 + (audioData[dataIndex] / 255) * 0.5
          positions[i] *= scale
          positions[i + 1] *= scale
        }

        particlesRef.current.geometry.attributes.position.needsUpdate = true
      }

      // Rotate tunnel and pulse with mids
      if (tunnelRef.current) {
        tunnelRef.current.rotation.x += 0.005 + midLevel * 0.02
        tunnelRef.current.rotation.y += 0.003 + midLevel * 0.01
        const scale = 1 + midLevel * 0.3
        tunnelRef.current.scale.set(scale, scale, scale)
      }

      // Animate glow spheres with highs
      if (glowSpheresRef.current) {
        glowSpheresRef.current.rotation.z += 0.01 + highLevel * 0.03
        glowSpheresRef.current.children.forEach((sphere, index) => {
          const scale = 1 + highLevel * 0.5 + (audioData[index * 20] / 255) * 0.5
          sphere.scale.set(scale, scale, scale)

          // Color shift based on audio
          const material = (sphere as THREE.Mesh).material as THREE.MeshBasicMaterial
          const hue = (index / 8 + Date.now() * 0.0001) % 1
          material.color.setHSL(hue, 1, 0.5 + highLevel * 0.3)
        })
      }

      // Camera movement - subtle wobble
      if (cameraRef.current) {
        cameraRef.current.position.x = Math.sin(Date.now() * 0.0005) * 2 * bassLevel
        cameraRef.current.position.y = Math.cos(Date.now() * 0.0003) * 2 * midLevel
        cameraRef.current.lookAt(0, 0, 0)
      }

      rendererRef.current.render(sceneRef.current, cameraRef.current)
    }

    animate()

    return () => {
      cancelAnimationFrame(animationId)
    }
  }, [audioData, bassLevel, midLevel, highLevel, isPlaying])

  return <div ref={containerRef} className="three-scene" />
}

export default ThreeScene
