import { Canvas, GroupProps, useFrame, useThree } from "@react-three/fiber";
import { MotionValue } from "framer-motion";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { handOver, RouteShape, sampleRoute } from "./geometry";

/**
 * World units are CSS pixels. The ground plane is pitched by PITCH, so any point
 * on the drawn route maps exactly to a point under the bus.
 */
const PITCH = 0.62;
const SIN = Math.sin(PITCH);

const LENGTH = 176;
const WIDTH = 66;
const HEIGHT = 70;

interface RoundedBoxProps extends Omit<GroupProps, "args"> {
  args: [number, number, number];
  radius: number;
}

const RoundedBox = ({ args: [width, height, depth], radius, children, ...props }: RoundedBoxProps) => {
  const geometry = useMemo(
    () => new RoundedBoxGeometry(width, height, depth, 4, radius),
    [width, height, depth, radius]
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <group {...props}>
      <mesh geometry={geometry}>{children}</mesh>
    </group>
  );
};

const useLettering = () => {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 96;
    const result = new THREE.CanvasTexture(canvas);
    result.colorSpace = THREE.SRGBColorSpace;
    result.anisotropy = 8;
    return result;
  }, []);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    let alive = true;
    document.fonts.load("800 72px Rubik").finally(() => {
      if (!alive) return;
      const canvas = texture.image as HTMLCanvasElement;
      const context = canvas.getContext("2d");
      if (!context) return;
      context.clearRect(0, 0, 512, 96);
      context.fillStyle = "#131a29";
      context.font = "800 72px Rubik, sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText("OCD{ev}", 256, 50);
      texture.needsUpdate = true;
      invalidate();
    });
    return () => {
      alive = false;
      texture.dispose();
    };
  }, [texture, invalidate]);

  return texture;
};

const Bus = ({ wheels }: { wheels: React.MutableRefObject<THREE.Group[]> }) => {
  const lettering = useLettering();
  const windows = [-62, -31, 0, 31];
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[4, 0.6, 6]} scale={[LENGTH * 0.56, WIDTH * 0.66, 1]}>
        <circleGeometry args={[1, 40]} />
        <meshBasicMaterial color='#131a29' transparent opacity={0.26} depthWrite={false} />
      </mesh>
      <RoundedBox args={[LENGTH, HEIGHT - 12, WIDTH]} radius={11} position-y={HEIGHT / 2 + 8}>
        <meshStandardMaterial color='#ffffff' emissive='#f1f5fa' emissiveIntensity={0.22} roughness={0.42} />
      </RoundedBox>
      <RoundedBox args={[LENGTH - 10, 10, WIDTH - 6]} radius={5} position-y={HEIGHT + 4}>
        <meshStandardMaterial color='#ffffff' roughness={0.5} />
      </RoundedBox>
      <RoundedBox args={[34, 7, 30]} radius={3} position={[-34, HEIGHT + 11, 0]}>
        <meshStandardMaterial color='#dfe5ec' roughness={0.6} />
      </RoundedBox>
      {[1, -1].map((side) => (
        <group key={side} rotation-y={side === 1 ? 0 : Math.PI}>
          {windows.map((x) => (
            <RoundedBox key={x} args={[26, 24, 3]} radius={1.4} position={[side * x, 55, WIDTH / 2]}>
              <meshStandardMaterial color='#131a29' roughness={0.16} metalness={0.25} />
            </RoundedBox>
          ))}
          <RoundedBox args={[22, 42, 3]} radius={1.4} position={[side * 64, 46, WIDTH / 2]}>
            <meshStandardMaterial color='#131a29' roughness={0.16} metalness={0.25} />
          </RoundedBox>
          <mesh position={[side * -22, 29, WIDTH / 2 + 0.8]}>
            <planeGeometry args={[88, 16.5]} />
            <meshBasicMaterial map={lettering} transparent toneMapped={false} />
          </mesh>
        </group>
      ))}
      <RoundedBox args={[3, 28, WIDTH - 14]} radius={1.4} position={[LENGTH / 2, 50, 0]}>
        <meshStandardMaterial color='#131a29' roughness={0.12} metalness={0.3} />
      </RoundedBox>
      <RoundedBox args={[3, 9, WIDTH - 24]} radius={1.4} position={[LENGTH / 2 + 0.5, 70, 0]}>
        <meshBasicMaterial color='#ff8463' toneMapped={false} />
      </RoundedBox>
      <RoundedBox args={[3, 20, WIDTH - 18]} radius={1.4} position={[-LENGTH / 2, 56, 0]}>
        <meshStandardMaterial color='#131a29' roughness={0.12} metalness={0.3} />
      </RoundedBox>
      {[-22, 22].map((z) => (
        <group key={z}>
          <mesh position={[LENGTH / 2 + 0.5, 24, z]} rotation-y={Math.PI / 2}>
            <circleGeometry args={[6, 24]} />
            <meshBasicMaterial color='#fff6d0' toneMapped={false} />
          </mesh>
          <mesh position={[-LENGTH / 2 - 0.5, 26, z]} rotation-y={-Math.PI / 2}>
            <circleGeometry args={[4.5, 20]} />
            <meshBasicMaterial color='#ff5a5a' toneMapped={false} />
          </mesh>
        </group>
      ))}
      {[-52, 48].flatMap((x) =>
        [1, -1].map((side) => (
          <group
            key={`${x}${side}`}
            position={[x, 14, side * (WIDTH / 2 - 3)]}
            ref={(node) => {
              if (node && !wheels.current.includes(node)) wheels.current.push(node);
            }}
          >
            <mesh rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[14, 14, 11, 28]} />
              <meshStandardMaterial color='#131a29' roughness={0.8} />
            </mesh>
            <mesh rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[6.5, 6.5, 12, 6]} />
              <meshStandardMaterial color='#ffffff' roughness={0.5} />
            </mesh>
          </group>
        ))
      )}
    </group>
  );
};

interface SceneProps {
  route: RouteShape;
  /** Position along the line, 0 to 1. Everything that rides the line reads this. */
  travel: MotionValue<number>;
  scale: number;
  /** How far before the end of the line the panel ends. */
  edge: number;
  wide: boolean;
}

const Drive = ({ route, travel, scale, edge, wide }: SceneProps) => {
  const bus = useRef<THREE.Group>(null);
  const wheels = useRef<THREE.Group[]>([]);
  const { size, invalidate } = useThree();
  const last = useRef<number | null>(null);
  const shake = useRef(0);
  const total = route.lengths[route.lengths.length - 1];

  useEffect(() => invalidate(), [invalidate, route, size, scale]);
  useEffect(() => travel.on("change", () => invalidate()), [travel, invalidate]);

  useFrame((_, elapsed) => {
    if (!bus.current) return;
    const delta = Math.min(elapsed, 0.1);
    const at = travel.get() * total;
    const moved = at - (last.current ?? at);
    last.current = at;

    // The road is felt only while driving, and more at speed.
    shake.current = THREE.MathUtils.damp(shake.current, Math.min(1, Math.abs(moved) / delta / 260), 9, delta);
    if (shake.current < 0.02) shake.current = 0;
    const bump = (Math.sin(at / 11) * 0.6 + Math.sin(at / 6.3) * 0.4) * shake.current;

    const { x, y, dx, dy } = sampleRoute(route, at);
    bus.current.scale.setScalar(handOver(at - total + edge, scale, wide).size);
    bus.current.position.set(x - size.width / 2, bump * 2.6, (y - size.height / 2) / SIN);
    bus.current.rotation.set(0, -Math.atan2(dy / SIN, dx), Math.sin(at / 15) * 0.014 * shake.current);
    wheels.current.forEach((wheel) => (wheel.rotation.z -= moved / (14 * scale)));
    if (shake.current) invalidate();
  });

  return (
    <group rotation-x={PITCH}>
      <group ref={bus} scale={scale}>
        <Bus wheels={wheels} />
      </group>
    </group>
  );
};

const BusScene = ({ onReady, ...props }: SceneProps & { onReady: () => void }) => (
  <Canvas
    orthographic
    flat
    frameloop='demand'
    style={{ pointerEvents: "none" }}
    dpr={[1, 2]}
    camera={{ position: [0, 0, 1000], near: -4000, far: 4000, zoom: 1 }}
    gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
    onCreated={onReady}
    aria-hidden='true'
  >
    <ambientLight intensity={1.7} />
    <directionalLight position={[-300, 700, 500]} intensity={2.1} />
    <Drive {...props} />
  </Canvas>
);

export default BusScene;
