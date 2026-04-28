// --- EXAMEN PARCIAL 1 ROBOT ESFERICO 3D LOPEZ VELAZQUEZ JUAN JESUS ---
// --- ROBÓTICA GRUPO:2007 PROF. JOSE DANIEL CASTRO DIAZ 27/042026  ---
'use client';

import { useState, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Grid, Environment, Html } from '@react-three/drei';

const lerp = (start: number, end: number, factor: number) => start + (end - start) * factor;

// --- COMPONENTES DEL ROBOT  ---
// Agregamos mostrarEtiqueta como parámetro
const RobotEsferico3D = ({ q1, q2, q3, pinzaAbierta, isGhost = false, px, py, pz, mostrarEtiqueta }: any) => {
  const q1Rad = q1 * (Math.PI / 180);
  const q2Rad = q2 * (Math.PI / 180);
  const dedoIzqRef = useRef<any>(null);
  const dedoDerRef = useRef<any>(null);

  useFrame((_, delta) => {
    const targetX = pinzaAbierta ? 1.5 : 0.5;
    if (dedoIzqRef.current) dedoIzqRef.current.position.x = lerp(dedoIzqRef.current.position.x, -targetX, delta * 8);
    if (dedoDerRef.current) dedoDerRef.current.position.x = lerp(dedoDerRef.current.position.x, targetX, delta * 8);
  });

  const materialProps = isGhost 
    ? { transparent: true, opacity: 0.3, wireframe: true, color: "#60a5fa" }
    : { metalness: 0.8, roughness: 0.2 };

  return (
    <group>
      {/* Base fija de 50cm */}
      <mesh position={[0, 25, 0]}>
        <cylinderGeometry args={[5, 6, 50, 32]} />
        <meshStandardMaterial {...materialProps} color={isGhost ? "#60a5fa" : "#1e293b"} />
      </mesh>

      <group position={[0, 50, 0]} rotation={[0, q1Rad, 0]}>
        <mesh>
          <sphereGeometry args={[6.5, 32, 32]} />
          <meshStandardMaterial {...materialProps} color={isGhost ? "#60a5fa" : "#cbd5e1"} />
        </mesh>

        <group rotation={[0, 0, -q2Rad]}>
          <mesh position={[0, 10, 0]}>
            <cylinderGeometry args={[4, 4, 20, 32]} />
            <meshStandardMaterial {...materialProps} color={isGhost ? "#60a5fa" : "#2563eb"} />
          </mesh>

          <mesh position={[0, q3 - 20, 0]}> 
            <cylinderGeometry args={[1.5, 1.5, 40, 32]} />
            <meshStandardMaterial {...materialProps} color={isGhost ? "#60a5fa" : "#f1f5f9"} />
          </mesh>

          {/* EFECTOR FINAL */}
          <group position={[0, q3, 0]}>
            <mesh position={[0, 2, 0]}>
              <boxGeometry args={[5, 4, 3]} />
              <meshStandardMaterial {...materialProps} color={isGhost ? "#60a5fa" : "#334155"} />
            </mesh>
            <mesh ref={dedoIzqRef} position={[-1.5, 6, 0]}>
              <boxGeometry args={[1, 4, 2]} />
              <meshStandardMaterial {...materialProps} color={isGhost ? "#60a5fa" : "#ef4444"} />
            </mesh>
            <mesh ref={dedoDerRef} position={[1.5, 6, 0]}>
              <boxGeometry args={[1, 4, 2]} />
              <meshStandardMaterial {...materialProps} color={isGhost ? "#60a5fa" : "#ef4444"} />
            </mesh>

            {/* Etiqueta Flotante del Efector */}
            {!isGhost && mostrarEtiqueta && (
              <Html 
                position={[0, 10, 0]} 
                center 
                style={{ pointerEvents: 'none' }}
              >
                <div className="bg-slate-900/90 backdrop-blur border border-emerald-500 text-white px-3 py-1.5 rounded-lg text-[11px] font-mono whitespace-nowrap shadow-[0_0_15px_rgba(16,185,129,0.3)] flex gap-2">
                  <span className="text-red-400">X:{px}</span>
                  <span className="text-green-400">Y:{py}</span>
                  <span className="text-blue-400">Z:{pz}</span>
                </div>
              </Html>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};

export default function RobotSimulator() {
  const [alumno, setAlumno] = useState("Juan Jesus Lopez Velazquez");
  const [institucion, setInstitucion] = useState("UNAM FES Aragón - Ing. en Computación");
  const [materia, setMateria] = useState("Robótica - Grupo 2007");
  
  // Estados del Robot Real
  const [q1, setQ1] = useState(0), [q2, setQ2] = useState(0), [q3, setQ3] = useState(20);
  const [px, setPx] = useState(0), [py, setPy] = useState(0), [pz, setPz] = useState(0);

  // Estados del Robot Destino (Sombra)
  const [targetQ1, setTargetQ1] = useState(90), [targetQ2, setTargetQ2] = useState(45), [targetQ3, setTargetQ3] = useState(30);
  const [targetPx, setTargetPx] = useState(0), [targetPy, setTargetPy] = useState(0), [targetPz, setTargetPz] = useState(0);
  
  const [pinzaAbierta, setPinzaAbierta] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [mostrarEtiqueta, setMostrarEtiqueta] = useState(true);
  // ESTADO PARA LA VENTANA EMERGENTE CUANDO HAY ERROR EN LOS VALORES
  const [modalData, setModalData] = useState({ show: false, message: "" });

  const animationRef = useRef<number>(0);

  const L_PINZA = 8;
  const L1 = 50;

  // CÁLCULO 1: Cinemática del Robot Real (Letrero Flotante)
  useEffect(() => {
    const q1Rad = q1 * (Math.PI / 180), q2Rad = q2 * (Math.PI / 180), ext = q3 + L_PINZA; 
    setPx(Number((ext * Math.cos(q1Rad) * Math.sin(q2Rad)).toFixed(2)));
    setPy(Number((ext * Math.sin(q1Rad) * Math.sin(q2Rad)).toFixed(2)));
    setPz(Number((ext * Math.cos(q2Rad) + L1).toFixed(2))); 
  }, [q1, q2, q3]);

  // CÁLCULO 2: Cinemática del Robot Sombra (Letrero Estático)
  useEffect(() => {
    const tQ1Rad = targetQ1 * (Math.PI / 180), tQ2Rad = targetQ2 * (Math.PI / 180), tExt = targetQ3 + L_PINZA; 
    setTargetPx(Number((tExt * Math.cos(tQ1Rad) * Math.sin(tQ2Rad)).toFixed(2)));
    setTargetPy(Number((tExt * Math.sin(tQ1Rad) * Math.sin(tQ2Rad)).toFixed(2)));
    setTargetPz(Number((tExt * Math.cos(tQ2Rad) + L1).toFixed(2))); 
  }, [targetQ1, targetQ2, targetQ3]);

  const triggerWarning = (msg: string) => {
    setModalData({ show: true, message: msg });
  };

  const handleHome = () => {
    if (isAnimating) return;
    setQ1(0); setQ2(0); setQ3(20);
    setTargetQ1(0); setTargetQ2(0); setTargetQ3(20);
  };

  // Validación de Entradas Manuales
  const handleManualBlur = (val: number, min: number, max: number, setter: any, nombre: string) => {
    if (val < min || val > max) {
      triggerWarning(`Error: El valor ingresado para ${nombre} (${val}) está fuera del rango permitido de [${min}, ${max}].`);
      setter(Math.max(min, Math.min(max, val))); 
    } else {
      setter(val);
    }
  };

  const ejecutarTrayectoria = () => {
    if (isAnimating) return;
    
    // INCISO E: Validación
    if (targetQ1 < -45 || targetQ1 > 225) return triggerWarning("El destino de la Base (q1) excede el límite permitido de [-45°, 225°].");
    if (targetQ2 < 0 || targetQ2 > 125) return triggerWarning("El destino del Hombro (q2) excede el límite permitido de [0°, 125°].");
    if (targetQ3 < 0 || targetQ3 > 30) return triggerWarning("El destino de la Extensión (q3) excede el límite permitido de [0cm, 30cm].");

    setIsAnimating(true);
    const start = { q1, q2, q3 }, startTime = performance.now();
    const anim = (time: number) => {
      const p = Math.min((time - startTime) / 2000, 1);
      const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      setQ1(lerp(start.q1, targetQ1, ease));
      setQ2(lerp(start.q2, targetQ2, ease));
      setQ3(lerp(start.q3, targetQ3, ease));
      if (p < 1) animationRef.current = requestAnimationFrame(anim);
      else setIsAnimating(false);
    };
    animationRef.current = requestAnimationFrame(anim);
  };

  return (
    <div className="flex flex-col h-screen bg-[#0a0f18] text-slate-300 overflow-hidden font-sans">
      
      {/* VENTANA EMERGENTE PARA EL ERROR*/}
      {modalData.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity">
          <div className="bg-slate-900 border border-red-500 rounded-xl shadow-[0_0_40px_rgba(239,68,68,0.2)] p-6 max-w-md w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center border border-red-500/50">
                <span className="text-red-500 font-bold text-xl">!</span>
              </div>
              <h2 className="text-lg font-bold text-red-500">Advertencia de Sistema</h2>
            </div>
            <p className="text-slate-300 mb-6 text-sm leading-relaxed">
              {modalData.message}
            </p>
            <button 
              onClick={() => setModalData({ show: false, message: "" })}
              className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-2.5 rounded-lg transition-colors"
            >
              ENTENDIDO
            </button>
          </div>
        </div>
      )}

      {/* CABECERA DE LA PAGINA WEB */}
      <header className="h-16 bg-[#111827] border-b border-slate-800 flex items-center justify-between px-6 z-20 shadow-md">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold text-white tracking-wide">EXAMEN PARCIAL 1 <span className="text-blue-500 text-[10px] block">ROBÓTICA GRUPO:2007</span></h1>
        </div>
        <div className="text-right">
          <p className="text-white font-bold text-sm">{alumno}</p>
          <p className="text-slate-500 text-[10px]">Prof. Jose Daniel Castro Diaz</p>
        </div>
      </header>

      <div className="flex flex-1 relative">
        <div className="flex-1 relative">
          <Canvas camera={{ position: [150, 110, 150], fov: 45 }}>
            <color attach="background" args={['#0a0f18']} />
            <ambientLight intensity={0.5} />
            <directionalLight position={[50, 50, 20]} intensity={1} />
            <Environment preset="night" />
            <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 2 + 0.1} />
            <Grid infiniteGrid fadeDistance={250} sectionColor="#1e293b" cellColor="#0f172a" />
            
            {/* MOSTRAR ETIQUETA DEL ROTOB REAL (VARIABLE)*/}
            <RobotEsferico3D q1={q1} q2={q2} q3={q3} pinzaAbierta={pinzaAbierta} px={px} py={py} pz={pz} mostrarEtiqueta={mostrarEtiqueta} />
            <RobotEsferico3D q1={targetQ1} q2={targetQ2} q3={targetQ3} isGhost={true} pinzaAbierta={pinzaAbierta} />
          </Canvas>

          {/* INDICADOR CARTESIANO DEL ROBOT SOMBRA  */}
          <div className="absolute top-6 left-6 p-4 bg-slate-900/90 border border-slate-700 rounded-xl shadow-2xl">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              Posición Efector Final (Sombra)
            </h3>
            <div className="flex gap-4 font-mono text-white text-xl">
              <div><span className="text-red-500 text-xs block">X (cm)</span>{targetPx}</div>
              <div className="border-x border-slate-700 px-4"><span className="text-green-500 text-xs block">Y (cm)</span>{targetPy}</div>
              <div><span className="text-blue-500 text-xs block">Z (cm)</span>{targetPz}</div>
            </div>
          </div>
        </div>

        <aside className="w-80 bg-[#111827] border-l border-slate-800 p-6 space-y-6 overflow-y-auto z-10 shadow-2xl">
          <button onClick={handleHome} className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-2 rounded-lg border border-slate-600 transition-all text-xs flex items-center justify-center gap-2">
              POSICIÓN INICIAL HOME (Q1:0, Q2:0, Q3:20)
          </button>

          <div className="space-y-4 pt-4 border-t border-slate-800">
            <h2 className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Planificador Target</h2>
            <div className="space-y-3">
              {[['q1', targetQ1, setTargetQ1, -45, 225], ['q2', targetQ2, setTargetQ2, 0, 125], ['q3', targetQ3, setTargetQ3, 0, 30]].map(([label, val, set, min, max]: any) => (
                <div key={label} className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-400 text-[10px] uppercase font-bold">{label} Destino</span>
                    <input 
                      type="number" 
                      value={val} 
                      onChange={(e) => set(Number(e.target.value))}
                      onBlur={(e) => handleManualBlur(Number(e.target.value), min, max, set, label)}
                      className="w-16 bg-slate-800 text-blue-400 font-bold text-center text-xs rounded outline-none border border-slate-700 focus:border-blue-500 py-1"
                    />
                  </div>
                  <input type="range" min={min} max={max} value={val} onChange={(e) => set(Number(e.target.value))} className="w-full accent-blue-500" />
                </div>
              ))}
            </div>
            <button onClick={ejecutarTrayectoria} disabled={isAnimating} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-900/20 disabled:opacity-50 transition-all">
              {isAnimating ? 'En Movimiento...' : '▶ Ejecutar Trayectoria'}
            </button>
          </div>

          <div className="pt-4 border-t border-slate-800 space-y-2">
            <button onClick={() => setPinzaAbierta(!pinzaAbierta)} className={`w-full py-2 rounded text-[10px] font-bold uppercase border transition-all ${pinzaAbierta ? 'border-slate-600 text-slate-400' : 'border-red-500 text-red-500 bg-red-900/10'}`}>
              {pinzaAbierta ? 'Pinza Abierta' : 'Pinza Cerrada'}
            </button>
            
            {/* BOTÓN ETIQUETA FLOTANTEE */}
            <button 
              onClick={() => setMostrarEtiqueta(!mostrarEtiqueta)} 
              className={`w-full py-2 rounded text-[10px] font-bold uppercase border transition-all ${mostrarEtiqueta ? 'border-emerald-600/30 text-emerald-500 bg-emerald-600/10 hover:bg-emerald-600/20' : 'border-slate-600 text-slate-500 hover:bg-slate-800'}`}
            >
              {mostrarEtiqueta ? '👁 Ocultar Coordenadas Pinza' : '👁 Mostrar Coordenadas Pinza'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}