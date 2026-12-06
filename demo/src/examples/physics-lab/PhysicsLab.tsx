import { Box, Html, PerspectiveCamera } from "@react-three/drei";
import { RigidBody } from "@react-three/rapier";
import { useState } from "react";
import { useDemo } from "../../App";

type Ball = { id: number; x: number; z: number; radius: number };

const makeBalls = (start: number, count: number): Ball[] =>
  Array.from({ length: count }, (_, index) => ({
    id: start + index,
    x: ((index % 4) - 1.5) * 1.25,
    z: Math.floor(index / 4) * 1.1 - 0.5,
    radius: 0.32 + (index % 3) * 0.08
  }));

function BallBody({ ball }: { ball: Ball }) {
  const colors = ["#ff6b6b", "#ffd166", "#06d6a0", "#4cc9f0", "#b197fc"];
  return (
    <RigidBody
      key={ball.id}
      colliders="ball"
      restitution={0.72}
      friction={0.65}
      position={[ball.x, 3.5 + (ball.id % 5) * 0.85, ball.z]}
      mass={1}
      linearDamping={0.08}
    >
      <mesh castShadow>
        <sphereGeometry args={[ball.radius, 32, 32]} />
        <meshStandardMaterial color={colors[ball.id % colors.length]} roughness={0.28} metalness={0.12} />
      </mesh>
    </RigidBody>
  );
}

export function PhysicsLab() {
  const { setPaused, setGravity } = useDemo();
  const [balls, setBalls] = useState<Ball[]>(() => makeBalls(1, 8));
  const [nextId, setNextId] = useState(9);
  const [gravityValue, setGravityValue] = useState(-9.81);
  const [paused, setPausedLocal] = useState(false);

  const addBall = () => {
    const ball = { id: nextId, x: (Math.random() - 0.5) * 3, z: (Math.random() - 0.5) * 2, radius: 0.38 };
    setBalls((current) => [...current, ball]);
    setNextId((current) => current + 1);
  };

  const reset = () => {
    setBalls(makeBalls(nextId, 8));
    setNextId((current) => current + 8);
    setPausedLocal(false);
    setPaused?.(false);
  };

  const changeGravity = (value: number) => {
    setGravityValue(value);
    setGravity?.(value);
  };

  const togglePause = () => {
    setPausedLocal((current) => {
      setPaused?.(!current);
      return !current;
    });
  };

  return (
    <>
      <PerspectiveCamera makeDefault position={[10, 8, 13]} fov={48} />
      <ambientLight intensity={0.65} />
      <directionalLight castShadow position={[6, 12, 7]} intensity={2.2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -4.15, 0]} receiveShadow>
        <planeGeometry args={[30, 24]} />
        <shadowMaterial opacity={0.18} />
      </mesh>
      <RigidBody type="fixed" colliders="cuboid" friction={0.9}>
        <Box args={[12, 0.5, 9]} position={[0, -3.9, 0]} receiveShadow>
          <meshStandardMaterial color="#64748b" roughness={0.82} />
        </Box>
      </RigidBody>
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[12, 5, 0.35]} position={[0, -1.4, -4.5]}>
          <meshStandardMaterial color="#94a3b8" transparent opacity={0.45} />
        </Box>
      </RigidBody>
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[0.35, 5, 9]} position={[-6, -1.4, 0]}>
          <meshStandardMaterial color="#94a3b8" transparent opacity={0.45} />
        </Box>
      </RigidBody>
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[0.35, 5, 9]} position={[6, -1.4, 0]}>
          <meshStandardMaterial color="#94a3b8" transparent opacity={0.45} />
        </Box>
      </RigidBody>
      {balls.map((ball) => <BallBody key={ball.id} ball={ball} />)}
      <Html fullscreen>
        <div style={{ position: "absolute", top: 14, right: 14, width: "min(310px, calc(100vw - 270px))", minWidth: 190, color: "#0f172a", fontFamily: "system-ui, sans-serif", pointerEvents: "none" }}>
          <div style={{ background: "rgba(255,255,255,.94)", border: "1px solid rgba(15,23,42,.12)", borderRadius: 16, padding: 14, boxShadow: "0 8px 30px #0f172a22", pointerEvents: "auto" }}>
            <div style={{ fontSize: 17, fontWeight: 800 }}>3D Fizik Laboratuvarı</div>
            <div style={{ fontSize: 12, color: "#475569", marginTop: 3 }}>Topları bırak, çarpışmaları izle, yerçekimini değiştir.</div>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button onClick={addBall} style={buttonStyle}>+ Top ekle</button>
              <button onClick={togglePause} style={buttonStyle}>{paused ? "Devam et" : "Duraklat"}</button>
              <button onClick={reset} style={buttonStyle}>Sıfırla</button>
            </div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginTop: 14 }}>
              Yerçekimi: {gravityValue.toFixed(1)} m/s²
              <input aria-label="Yerçekimi" type="range" min="-20" max="0" step="0.5" value={gravityValue} onChange={(event) => changeGravity(Number(event.target.value))} style={{ width: "100%", display: "block", marginTop: 6 }} />
            </label>
            <div style={{ display: "flex", justifyContent: "space-between", color: "#475569", fontSize: 11, marginTop: 5 }}>
              <span>Top sayısı: {balls.length}</span><span>Gerçek zamanlı fizik</span>
            </div>
          </div>
        </div>
      </Html>
    </>
  );
}

const buttonStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
  border: 0,
  borderRadius: 9,
  padding: "9px 6px",
  background: "#2563eb",
  color: "white",
  fontSize: 12,
  fontWeight: 700,
  cursor: "pointer",
  touchAction: "manipulation"
};
