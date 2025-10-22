import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF, Environment, useAnimations, MeshReflectorMaterial, Stars, Sparkles, ContactShadows } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";

function Car() {
  const { scene, animations } = useGLTF("/models/car.glb");
  const { actions } = useAnimations(animations, scene);
  const carRef = useRef();
  const [hovered, setHovered] = useState(false);

  // Animation professionnelle de la voiture
  useFrame((state) => {
    if (carRef.current) {
      // Rotation lente et fluide
      carRef.current.rotation.y += 0.005;
      
      // Effet de flottement subtil
      carRef.current.position.y = -1 + Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      
      // Effet de scale au hover
      const targetScale = hovered ? 1.7 : 1.5;
      carRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
  });

  useEffect(() => {
    // Si ton modèle contient des animations, tu peux les activer ici
    // actions["RouesTourner"]?.play();
  }, [actions]);

  return (
    <primitive
      ref={carRef}
      object={scene}
      scale={1.5}
      position={[0, -1, 0]}
      rotation={[0, Math.PI, 0]}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    />
  );
}

function Ground() {
  const groundRef = useRef();
  
  useFrame((state) => {
    if (groundRef.current) {
      // Animation subtile du sol
      groundRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.1) * 0.01;
    }
  });

  return (
    <mesh ref={groundRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]}>
      <planeGeometry args={[50, 50]} />
      <MeshReflectorMaterial 
        blur={[300, 100]} 
        mirror={0.8} 
        color="#0a0a0a"
        metalness={0.9}
        roughness={0.1}
        resolution={1024}
        mixBlur={1}
        mixStrength={2}
      />
    </mesh>
  );
}

// Composant pour les effets de particules
function ParticleEffects() {
  return (
    <group>
      <Sparkles 
        count={100} 
        scale={10} 
        size={2} 
        speed={0.4} 
        color="#ffffff"
        opacity={0.8}
      />
      <Stars 
        radius={100} 
        depth={50} 
        count={5000} 
        factor={4} 
        saturation={0} 
        fade 
        speed={1}
      />
    </group>
  );
}

// Animation de caméra professionnelle
function CameraAnimation() {
  const cameraRef = useRef();
  
  useFrame((state) => {
    if (cameraRef.current) {
      // Mouvement orbital fluide
      const time = state.clock.elapsedTime;
      cameraRef.current.position.x = Math.cos(time * 0.2) * 8;
      cameraRef.current.position.z = Math.sin(time * 0.2) * 8;
      cameraRef.current.position.y = 3 + Math.sin(time * 0.3) * 1;
      cameraRef.current.lookAt(0, 0, 0);
    }
  });

  return null;
}

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: 'linear-gradient(135deg, #0c0c0c 0%, #1a1a2e 50%, #16213e 100%)' }}>
      <h1 style={{ 
        position: 'absolute', 
        top: '20px', 
        left: '20px', 
        color: 'white', 
        zIndex: 1000,
        fontSize: '2rem',
        fontWeight: 'bold',
        textShadow: '0 0 20px rgba(255,255,255,0.5)',
        fontFamily: 'Arial, sans-serif'
      }}>
        🚗 Voiture 3D Professionnelle
      </h1>
      <Canvas 
        shadows 
        camera={{ position: [8, 4, 8], fov: 50 }}
        gl={{ 
          antialias: true, 
          alpha: true,
          powerPreference: "high-performance"
        }}
      >
        {/* Éclairage professionnel */}
        <ambientLight intensity={0.3} />
        <directionalLight 
          position={[10, 10, 5]} 
          intensity={1.5}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4a9eff" />
        <pointLight position={[10, -10, 10]} intensity={0.5} color="#ff6b6b" />
        
        {/* Effets de particules et étoiles */}
        <ParticleEffects />
        
        {/* Animation de caméra */}
        <CameraAnimation />
        
        <Suspense fallback={
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[2, 2, 2]} />
            <meshStandardMaterial color="#ff6b6b" emissive="#ff6b6b" emissiveIntensity={0.5} />
          </mesh>
        }>
          <Car />
          <Ground />
          <ContactShadows 
            opacity={0.4} 
            scale={20} 
            blur={2} 
            far={4.5} 
            resolution={256} 
            color="#000000"
          />
          <Environment preset="night" />
        </Suspense>
        
        {/* Contrôles de caméra améliorés */}
        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          autoRotate={true}
          autoRotateSpeed={1}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI - Math.PI / 6}
          minDistance={5}
          maxDistance={20}
        />
      </Canvas>
    </div>
  );
}
