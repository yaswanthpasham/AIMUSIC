"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

function AudioCore() {
  const core = useRef<THREE.Mesh>(null);
  const ringOne = useRef<THREE.Mesh>(null);
  const ringTwo = useRef<THREE.Mesh>(null);
  const ringThree = useRef<THREE.Mesh>(null);

  useFrame(({ clock, pointer }) => {
    const t = clock.elapsedTime;
    const pulse = 1 + Math.sin(t * 2.4) * 0.045;

    if (core.current) {
      core.current.rotation.y = t * 0.42 + pointer.x * 0.16;
      core.current.rotation.x = pointer.y * 0.12;
      core.current.scale.setScalar(pulse);
    }

    if (ringOne.current) {
      ringOne.current.rotation.x = t * 0.34;
      ringOne.current.rotation.z = t * 0.18;
    }

    if (ringTwo.current) {
      ringTwo.current.rotation.y = -t * 0.24;
      ringTwo.current.rotation.z = t * 0.12 + pointer.x * 0.2;
    }

    if (ringThree.current) {
      ringThree.current.rotation.x = -t * 0.2;
      ringThree.current.rotation.y = t * 0.28;
    }
  });

  return (
    <group>
      <mesh ref={core}>
        <sphereGeometry args={[1.12, 80, 80]} />
        <meshStandardMaterial
          color="#10233f"
          emissive="#22D3EE"
          emissiveIntensity={1.36}
          metalness={0.86}
          roughness={0.16}
          transparent
          opacity={0.88}
        />
      </mesh>
      <mesh scale={1.05}>
        <icosahedronGeometry args={[1.22, 2]} />
        <meshBasicMaterial color="#A855F7" wireframe transparent opacity={0.23} />
      </mesh>
      <mesh ref={ringOne} rotation={[Math.PI / 2.6, 0, 0]}>
        <torusGeometry args={[1.72, 0.012, 12, 168]} />
        <meshBasicMaterial color="#22D3EE" transparent opacity={0.84} />
      </mesh>
      <mesh ref={ringTwo} rotation={[0, Math.PI / 2.5, 0]}>
        <torusGeometry args={[2.08, 0.009, 12, 168]} />
        <meshBasicMaterial color="#EC4899" transparent opacity={0.68} />
      </mesh>
      <mesh ref={ringThree} rotation={[Math.PI / 2.2, Math.PI / 5, 0]}>
        <torusGeometry args={[2.48, 0.006, 12, 168]} />
        <meshBasicMaterial color="#F59E0B" transparent opacity={0.45} />
      </mesh>
    </group>
  );
}

function StarField() {
  const points = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const data = new Float32Array(900);
    for (let i = 0; i < 300; i += 1) {
      const radius = 3.2 + Math.random() * 4.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      data[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      data[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      data[i * 3 + 2] = radius * Math.cos(phi);
    }
    return data;
  }, []);

  useFrame(({ clock }) => {
    if (points.current) {
      points.current.rotation.y = clock.elapsedTime * 0.03;
      points.current.rotation.x = Math.sin(clock.elapsedTime * 0.18) * 0.04;
    }
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#BAE6FD" size={0.018} transparent opacity={0.62} sizeAttenuation />
    </points>
  );
}

export function QuantumScene({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Canvas
        camera={{ position: [0, 0, 6], fov: 46 }}
        dpr={[1, 1.7]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true }}
      >
        <ambientLight intensity={0.55} />
        <pointLight position={[3, 2, 4]} color="#22D3EE" intensity={14} distance={8} />
        <pointLight position={[-3, -1.5, 3]} color="#EC4899" intensity={9} distance={7} />
        <pointLight position={[0, 3, -2]} color="#F59E0B" intensity={4} distance={7} />
        <StarField />
        <AudioCore />
      </Canvas>
    </div>
  );
}
