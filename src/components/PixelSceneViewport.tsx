import React from 'react';
import { SceneId } from '../game/types';

interface PixelSceneViewportProps {
  scene: SceneId;
  caption?: string;
  semesterLabel?: string;
}

const G = '#33FF33';
const GD = '#198019';
const A = '#FFB000';
const AD = '#8A5E00';
const B = '#000000';

function PixelStudent({ x, y, walking = false }: { x: number; y: number; walking?: boolean }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <g className={walking ? 'animate-sprite-bob' : undefined}>
        {/* Head */}
        <rect x="4" y="0" width="8" height="7" fill={G} />
        <rect x="6" y="2" width="2" height="2" fill={B} />
        <rect x="9" y="2" width="2" height="2" fill={B} />
        {/* Backpack */}
        <rect x="0" y="7" width="4" height="9" fill={A} />
        <rect x="1" y="9" width="2" height="4" fill={AD} />
        {/* Torso */}
        <rect x="4" y="7" width="8" height="9" fill={G} />
        <rect x="5" y="9" width="6" height="2" fill={GD} />
        {/* Legs */}
        <rect x="4" y="16" width="3" height="6" fill={G} />
        <rect x="9" y="16" width="3" height="6" fill={G} />
        {/* Shoes */}
        <rect x="4" y="21" width="4" height="2" fill={A} />
        <rect x="9" y="21" width="4" height="2" fill={A} />
      </g>
    </g>
  );
}

function PixelCloud({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <g className="animate-cloud-drift">
        <rect x="4" y="0" width="14" height="4" fill={GD} />
        <rect x="0" y="4" width="24" height="4" fill={GD} />
        <rect x="6" y="2" width="10" height="2" fill={G} />
      </g>
    </g>
  );
}

export const PixelSceneViewport: React.FC<PixelSceneViewportProps> = ({
  scene,
  caption,
  semesterLabel,
}) => {
  return (
    <div className="crt-frame p-2 bg-black" data-testid="scene-viewport" data-scene={scene}>
      <div className="flex items-center justify-between px-2 pb-1 text-sm text-[#FFB000] border-b border-[#198019] mb-1.5">
        <span className="font-pixel text-[10px] tracking-wider uppercase">
          {semesterLabel || 'CAMPUS TERMINAL'}
        </span>
        <span className="text-base text-[#33FF33] truncate max-w-[60%]">
          {caption || 'APPLE II // GRAPHICS MODE'}
        </span>
      </div>

      <div className="relative w-full overflow-hidden bg-black border border-[#198019]">
        <svg
          viewBox="0 0 320 96"
          className="w-full h-28 sm:h-36 block"
          shapeRendering="crispEdges"
          role="img"
          aria-label={`Retro pixel scene: ${scene}`}
        >
          <rect width="320" height="96" fill={B} />

          {/* Stars / ambient sky dots for outdoor scenes */}
          {(scene === 'title' || scene === 'campus_walk' || scene === 'roadtrip' || scene === 'abroad' || scene === 'graduation') && (
            <g>
              <rect x="20" y="10" width="2" height="2" fill={GD} />
              <rect x="74" y="16" width="2" height="2" fill={A} />
              <rect x="132" y="8" width="2" height="2" fill={GD} />
              <rect x="198" y="14" width="2" height="2" fill={G} />
              <rect x="255" y="9" width="2" height="2" fill={GD} />
              <rect x="296" y="18" width="2" height="2" fill={A} />
            </g>
          )}

          {scene === 'title' && (
            <g>
              <PixelCloud x={44} y={18} />
              <PixelCloud x={210} y={14} />
              {/* Clocktower */}
              <rect x="136" y="14" width="48" height="62" fill={GD} />
              <rect x="148" y="4" width="24" height="10" fill={A} />
              <rect x="158" y="0" width="4" height="4" fill={A} />
              {/* Clock face */}
              <rect x="150" y="22" width="20" height="18" fill={B} />
              <rect x="152" y="24" width="16" height="14" fill={A} />
              <rect x="159" y="26" width="2" height="6" fill={B} />
              <rect x="159" y="31" width="6" height="2" fill={B} />
              {/* Side Campus Halls */}
              <rect x="72" y="40" width="64" height="36" fill={GD} />
              <rect x="184" y="40" width="64" height="36" fill={GD} />
              {/* Windows */}
              {[82, 98, 114, 194, 210, 226].map((wx) => (
                <g key={wx}>
                  <rect x={wx} y="48" width="8" height="8" fill={A} />
                  <rect x={wx} y="62" width="8" height="8" fill={B} />
                </g>
              ))}
              {/* Ground */}
              <rect x="0" y="76" width="320" height="4" fill={G} />
              <rect x="0" y="80" width="320" height="16" fill="#071807" />
              <PixelStudent x={46} y={53} walking />
            </g>
          )}

          {scene === 'bookstore' && (
            <g>
              {/* Shelves */}
              <rect x="18" y="14" width="120" height="4" fill={A} />
              <rect x="18" y="34" width="120" height="4" fill={A} />
              {/* Textbooks on shelf */}
              <rect x="24" y="4" width="8" height="10" fill={G} />
              <rect x="34" y="4" width="8" height="10" fill={A} />
              <rect x="44" y="6" width="8" height="8" fill={G} />
              <rect x="64" y="24" width="12" height="10" fill={G} />
              <rect x="78" y="24" width="12" height="10" fill={A} />
              <rect x="92" y="24" width="12" height="10" fill={G} />
              {/* Sign */}
              <rect x="172" y="10" width="126" height="22" fill={GD} />
              <rect x="176" y="14" width="118" height="14" fill={B} />
              <text x="235" y="24" textAnchor="middle" fill={A} fontSize="8" fontFamily="monospace">
                BOOKSTORE
              </text>
              {/* Counter */}
              <rect x="160" y="54" width="144" height="22" fill={GD} />
              <rect x="156" y="50" width="152" height="4" fill={A} />
              {/* Register */}
              <rect x="256" y="38" width="24" height="12" fill={G} />
              <rect x="260" y="40" width="16" height="6" fill={B} />
              {/* Ground */}
              <rect x="0" y="76" width="320" height="4" fill={G} />
              <PixelStudent x={94} y={53} />
            </g>
          )}

          {scene === 'campus_walk' && (
            <g>
              <PixelCloud x={64} y={14} />
              <PixelCloud x={230} y={20} />
              {/* Pixel Trees */}
              {[36, 128, 250].map((tx) => (
                <g key={tx}>
                  <rect x={tx + 6} y="54" width="6" height="22" fill={A} />
                  <rect x={tx} y="34" width="18" height="20" fill={GD} />
                  <rect x={tx + 4} y="28" width="10" height="8" fill={G} />
                </g>
              ))}
              {/* Hall silhouette */}
              <rect x="168" y="42" width="64" height="34" fill={GD} />
              <rect x="176" y="48" width="10" height="10" fill={A} />
              <rect x="194" y="48" width="10" height="10" fill={A} />
              <rect x="212" y="48" width="10" height="10" fill={A} />
              {/* Quad path */}
              <rect x="0" y="76" width="320" height="4" fill={G} />
              <PixelStudent x={82} y={53} walking />
            </g>
          )}

          {scene === 'dorm' && (
            <g>
              {/* Bunk bed */}
              <rect x="20" y="18" width="6" height="58" fill={A} />
              <rect x="96" y="18" width="6" height="58" fill={A} />
              <rect x="26" y="30" width="70" height="4" fill={A} />
              <rect x="26" y="58" width="70" height="4" fill={A} />
              <rect x="28" y="24" width="16" height="6" fill={G} />
              <rect x="28" y="52" width="16" height="6" fill={G} />
              {/* Desk & Retro CRT Computer */}
              <rect x="160" y="54" width="90" height="4" fill={A} />
              <rect x="168" y="58" width="4" height="18" fill={A} />
              <rect x="240" y="58" width="4" height="18" fill={A} />
              <rect x="184" y="32" width="32" height="22" fill={GD} />
              <rect x="188" y="35" width="24" height="14" fill={B} />
              <rect x="190" y="38" width="14" height="2" fill={G} className="animate-pixel-blink" />
              {/* Ramen cup */}
              <rect x="228" y="44" width="10" height="10" fill={A} />
              <rect x="230" y="39" width="2" height="4" fill={G} className="animate-sprite-bob" />
              <rect x="234" y="37" width="2" height="5" fill={G} className="animate-sprite-bob" />
              {/* Floor */}
              <rect x="0" y="76" width="320" height="4" fill={G} />
              <PixelStudent x={126} y={53} />
            </g>
          )}

          {scene === 'library' && (
            <g>
              {/* Tall bookshelves */}
              {[18, 66, 224, 272].map((bx) => (
                <g key={bx}>
                  <rect x={bx} y="14" width="34" height="62" fill={GD} />
                  <rect x={bx + 2} y="26" width="30" height="2" fill={B} />
                  <rect x={bx + 2} y="42" width="30" height="2" fill={B} />
                  <rect x={bx + 2} y="58" width="30" height="2" fill={B} />
                  <rect x={bx + 5} y="18" width="6" height="8" fill={A} />
                  <rect x={bx + 14} y="32" width="6" height="10" fill={G} />
                  <rect x={bx + 20} y="48" width="8" height="10" fill={A} />
                </g>
              ))}
              {/* Study table & lamp */}
              <rect x="116" y="56" width="88" height="4" fill={A} />
              <rect x="122" y="60" width="4" height="16" fill={A} />
              <rect x="194" y="60" width="4" height="16" fill={A} />
              {/* Stacked books */}
              <rect x="130" y="48" width="18" height="8" fill={G} />
              <rect x="132" y="42" width="14" height="6" fill={A} />
              {/* Lamp */}
              <rect x="182" y="40" width="4" height="16" fill={G} />
              <rect x="176" y="34" width="16" height="6" fill={A} />
              <rect x="0" y="76" width="320" height="4" fill={G} />
              <PixelStudent x={152} y={53} />
            </g>
          )}

          {scene === 'lab' && (
            <g>
              {/* Chalkboard */}
              <rect x="70" y="10" width="180" height="36" fill={GD} />
              <rect x="74" y="14" width="172" height="28" fill={B} />
              <text x="160" y="28" textAnchor="middle" fill={G} fontSize="8" fontFamily="monospace">
                O-CHEM // WEED-OUT
              </text>
              <text x="160" y="38" textAnchor="middle" fill={A} fontSize="7" fontFamily="monospace">
                CH3-CH2-OH + ???
              </text>
              {/* Lab Bench & Beakers */}
              <rect x="86" y="56" width="148" height="4" fill={A} />
              <rect x="98" y="42" width="12" height="14" fill={G} />
              <rect x="100" y="44" width="8" height="6" fill={B} />
              <rect x="102" y="36" width="3" height="3" fill={A} className="animate-sprite-bob" />
              <rect x="206" y="40" width="14" height="16" fill={A} />
              <rect x="208" y="42" width="10" height="8" fill={B} />
              <rect x="0" y="76" width="320" height="4" fill={G} />
              <PixelStudent x={152} y={53} />
            </g>
          )}

          {scene === 'apartment' && (
            <g>
              {/* Brick apartment block */}
              <rect x="44" y="14" width="232" height="62" fill={GD} />
              <rect x="48" y="18" width="224" height="54" fill={B} />
              {/* Dripping pipe / dehumidifier */}
              <rect x="64" y="24" width="18" height="16" fill={A} />
              <rect x="70" y="44" width="4" height="4" fill={G} className="animate-sprite-bob" />
              {/* Mattress / boxes */}
              <rect x="180" y="58" width="60" height="14" fill={GD} />
              <rect x="204" y="44" width="24" height="14" fill={A} />
              <rect x="0" y="76" width="320" height="4" fill={G} />
              <PixelStudent x={122} y={53} />
            </g>
          )}

          {scene === 'roadtrip' && (
            <g>
              <PixelCloud x={50} y={14} />
              <PixelCloud x={220} y={16} />
              {/* Pixel Car */}
              <g className="animate-sprite-bob">
                <rect x="104" y="50" width="96" height="18" fill={A} />
                <rect x="122" y="38" width="54" height="12" fill={A} />
                <rect x="128" y="40" width="18" height="8" fill={B} />
                <rect x="150" y="40" width="20" height="8" fill={B} />
                <rect x="116" y="64" width="14" height="12" fill={G} />
                <rect x="174" y="64" width="14" height="12" fill={G} />
              </g>
              {/* Road */}
              <rect x="0" y="76" width="320" height="4" fill={G} />
              <rect x="20" y="84" width="32" height="3" fill={A} />
              <rect x="100" y="84" width="32" height="3" fill={A} />
              <rect x="180" y="84" width="32" height="3" fill={A} />
              <rect x="260" y="84" width="32" height="3" fill={A} />
            </g>
          )}

          {scene === 'office' && (
            <g>
              {/* Cubicle wall & window */}
              <rect x="30" y="16" width="260" height="60" fill={GD} />
              <rect x="36" y="22" width="248" height="50" fill={B} />
              <rect x="50" y="28" width="84" height="18" fill={GD} />
              <rect x="54" y="30" width="76" height="14" fill={B} />
              <text x="92" y="40" textAnchor="middle" fill={A} fontSize="7" fontFamily="monospace">
                INTERN HQ
              </text>
              {/* Desk & monitor */}
              <rect x="160" y="54" width="94" height="4" fill={A} />
              <rect x="188" y="34" width="34" height="20" fill={G} />
              <rect x="192" y="37" width="26" height="12" fill={B} />
              <rect x="0" y="76" width="320" height="4" fill={G} />
              <PixelStudent x={136} y={53} />
            </g>
          )}

          {scene === 'abroad' && (
            <g>
              {/* Pixel Eiffel / Cathedral silhouette */}
              <rect x="220" y="46" width="32" height="30" fill={GD} />
              <rect x="226" y="30" width="20" height="16" fill={GD} />
              <rect x="232" y="16" width="8" height="14" fill={A} />
              <rect x="235" y="8" width="2" height="8" fill={A} />
              {/* Airplane */}
              <g className="animate-cloud-drift">
                <rect x="78" y="20" width="34" height="6" fill={G} />
                <rect x="90" y="14" width="8" height="18" fill={A} />
                <rect x="76" y="16" width="6" height="4" fill={A} />
              </g>
              <rect x="0" y="76" width="320" height="4" fill={G} />
              <PixelStudent x={78} y={53} walking />
            </g>
          )}

          {scene === 'sick' && (
            <g>
              {/* Medical Cross */}
              <rect x="152" y="14" width="16" height="4" fill={A} />
              <rect x="158" y="8" width="4" height="16" fill={A} />
              {/* Infirmary Bed */}
              <rect x="86" y="56" width="148" height="8" fill={GD} />
              <rect x="86" y="48" width="12" height="28" fill={A} />
              <rect x="222" y="52" width="12" height="24" fill={A} />
              <rect x="102" y="48" width="22" height="8" fill={G} />
              <rect x="128" y="50" width="80" height="6" fill={G} className="animate-pixel-blink" />
              <rect x="0" y="76" width="320" height="4" fill={G} />
            </g>
          )}

          {scene === 'graduation' && (
            <g>
              {/* Graduation Stage */}
              <rect x="64" y="60" width="192" height="16" fill={GD} />
              <rect x="60" y="56" width="200" height="4" fill={A} />
              {/* Flying caps */}
              <g className="animate-sprite-bob">
                <rect x="90" y="18" width="16" height="4" fill={A} />
                <rect x="94" y="22" width="8" height="4" fill={G} />
                <rect x="210" y="14" width="16" height="4" fill={A} />
                <rect x="214" y="18" width="8" height="4" fill={G} />
              </g>
              {/* Banner */}
              <rect x="106" y="12" width="108" height="18" fill={B} stroke={G} strokeWidth="2" />
              <text x="160" y="24" textAnchor="middle" fill={A} fontSize="8" fontFamily="monospace">
                COMMENCEMENT!
              </text>
              <rect x="0" y="76" width="320" height="4" fill={G} />
              <PixelStudent x={152} y={33} />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
