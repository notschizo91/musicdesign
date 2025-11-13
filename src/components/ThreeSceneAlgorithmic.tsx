import { useEffect, useRef } from 'react'
import * as THREE from 'three'

interface ThreeSceneAlgorithmicProps {
  isPlaying: boolean
  intensity?: number
}

const ThreeSceneAlgorithmic = ({ isPlaying, intensity = 0.7 }: ThreeSceneAlgorithmicProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const particlesRef = useRef<THREE.Points | null>(null)
  const tunnelRef = useRef<THREE.Mesh | null>(null)
  const glowSpheresRef = useRef<THREE.Group | null>(null)
  const timeRef = useRef(0)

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
      const angle = (i / 3) * 0.5
      const radius = Math.random() * 50 + 10
      positions[i] = Math.cos(angle) * radius
      positions[i + 1] = Math.sin(angle) * radius
      positions[i + 2] = (Math.random() - 0.5) * 100

      colors[i] = Math.random() * 0.5 + 0.5
      colors[i + 1] = Math.random() * 0.3
      colors[i + 2] = Math.random() * 0.8 + 0.2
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

    // Create glow spheres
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

    // Add lights
    const ambientLight = new THREE.AmbientLight(0xff00ff, 0.3)
    scene.add(ambientLight)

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
      timeRef.current += 0.016 // Approximate 60fps

      // Create algorithmic "beats" based on time
      const bassWave = Math.sin(timeRef.current * 2) * 0.5 + 0.5
      const midWave = Math.sin(timeRef.current * 3.5) * 0.5 + 0.5
      const highWave = Math.sin(timeRef.current * 5) * 0.5 + 0.5

      // Add some randomness for variation
      const randomPulse = Math.random() * 0.2
      const bassLevel = (bassWave * 0.8 + randomPulse) * intensity
      const midLevel = (midWave * 0.8 + randomPulse) * intensity
      const highLevel = (highWave * 0.8 + randomPulse) * intensity

      // Rotate and pulse particles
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

          // Pulse effect
          const pulseScale = 1 + Math.sin(timeRef.current * 2 + i * 0.01) * 0.1
          const baseX = Math.cos((i / 3) * 0.5) * (Math.abs(positions[i]) / positions[i] || 1)
          const baseY = Math.sin((i / 3) * 0.5) * (Math.abs(positions[i + 1]) / positions[i + 1] || 1)

          positions[i] = baseX * (Math.abs(positions[i]) * pulseScale)
          positions[i + 1] = baseY * (Math.abs(positions[i + 1]) * pulseScale)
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

      // Animate glow spheres
      if (glowSpheresRef.current) {
        glowSpheresRef.current.rotation.z += 0.01 + highLevel * 0.03
        glowSpheresRef.current.children.forEach((sphere, index) => {
          const sphereWave = Math.sin(timeRef.current * 4 + index * 0.5) * 0.5 + 0.5
          const scale = 1 + highLevel * 0.5 + sphereWave * 0.3
          sphere.scale.set(scale, scale, scale)

          // Color shift
          const material = (sphere as THREE.Mesh).material as THREE.MeshBasicMaterial
          const hue = (index / 8 + timeRef.current * 0.05) % 1
          material.color.setHSL(hue, 1, 0.5 + highLevel * 0.3)
        })
      }

      // Camera movement
      if (cameraRef.current) {
        cameraRef.current.position.x = Math.sin(timeRef.current * 0.5) * 2 * bassLevel
        cameraRef.current.position.y = Math.cos(timeRef.current * 0.3) * 2 * midLevel
        cameraRef.current.lookAt(0, 0, 0)
      }

      rendererRef.current.render(sceneRef.current, cameraRef.current)
    }

    animate()

    return () => {
      cancelAnimationFrame(animationId)
    }
  }, [isPlaying, intensity])

  return <div ref={containerRef} className="three-scene" />
}

export default ThreeSceneAlgorithmic
