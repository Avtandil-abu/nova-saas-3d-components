import React, { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

// ნაწილაკების სფეროს კომპონენტი
function AnimatedSphere({ color = "#a855f7" }) {
    const pointsRef = useRef()
    const count = 3000 // ნაწილაკების რაოდენობა

    // ვქმნით ნაწილაკების პოზიციებს სფეროს ფორმაში
    const particlesPosition = useMemo(() => {
        const positions = new Float32Array(count * 3)
        for (let i = 0; i < count; i++) {
            const u = Math.random()
            const v = Math.random()
            const theta = u * 2.0 * Math.PI
            const phi = Math.acos(2.0 * v - 1.0)
            const r = 1.6 // სფეროს რადიუსი

            positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
            positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
            positions[i * 3 + 2] = r * Math.cos(phi)
        }
        return positions
    }, [count])

    // ანიმაციის ციკლი (60 FPS)
    useFrame((state) => {
        const time = state.clock.getElapsedTime()
        const positions = pointsRef.current.geometry.attributes.position.array

        for (let i = 0; i < count; i++) {
            const i3 = i * 3

            // მაუსის პოზიციაზე დაფუძნებული ინტერაქცია
            const mouseInfluence = (state.pointer.x * 0.05) + (state.pointer.y * 0.05);

            // მათემატიკური ტალღის ეფექტი
            const wave = Math.sin(time * 0.5 + positions[i3] * 2 + positions[i3 + 1] * 2) * 0.03

            positions[i3] += Math.cos(time * 0.2) * 0.001 + wave * mouseInfluence;
            positions[i3 + 1] += Math.sin(time * 0.2) * 0.001 + wave * (1 - mouseInfluence);
        }
        pointsRef.current.geometry.attributes.position.needsUpdate = true

        // ნელი, ავტომატური ბრუნვა
        pointsRef.current.rotation.y = time * 0.05
        pointsRef.current.rotation.x = time * 0.02
    })

    return (
        <points ref={pointsRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    args={[particlesPosition, 3]}
                />
            </bufferGeometry>
            {/* ნაწილაკების ვიზუალი: ფერი და ზომა */}
            <pointsMaterial
                size={0.025}
                color={color}
                sizeAttenuation={true}
                depthWrite={false}
                transparent
                opacity={0.9}
                blending={THREE.AdditiveBlending}
            />
        </points>
    )
}

// მთავარი კომპონენტი
export default function ParticleOrb() {
    return (
        <div style={{ width: '100%', height: '100%', minHeight: '300px', background: '#000000', position: 'relative' }}>

            {/* 3D სცენა */}
            <Canvas camera={{ position: [0, 0, 4.5], fov: 60 }} style={{ position: 'absolute', top: 0, left: 0 }}>
                <ambientLight intensity={0.6} />

                {/* ნეონისფერი სფერო */}
                <AnimatedSphere />

                {/* დამატებითი "ნაპერწკლები" ეფექტისთვის */}
                <Sparkles count={50} scale={2.5} size={1} speed={0.3} color="#22d3ee" />

                <OrbitControls enableZoom={false} autoRotate={false} />
            </Canvas>
        </div>
    )
}