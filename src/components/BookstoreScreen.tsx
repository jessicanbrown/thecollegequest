import React, { useState } from 'react';
import { BOOKSTORE_ITEMS, MAJORS } from '../game/data';
import { GameState, SupplyKey } from '../game/types';
import { PixelSceneViewport } from './PixelSceneViewport';

interface BookstoreScreenProps {
  state: GameState;
  isMidGameRestock?: boolean;
  onBuy: (itemKey: SupplyKey, qty: number) => string;
  onContinue: () => void;
}

export const BookstoreScreen: React.FC<BookstoreScreenProps> = ({
  state,
  isMidGameRestock = false,
  onBuy,
  onContinue,
}) => {
  const [feedback, setFeedback] = useState<string>(
    isMidGameRestock
      ? 'Restock supplies before your next semester push.'
      : 'Spend your starting cash wisely. Each semester uses 2 Ramen Packs!'
  );

  const handleBuy = (key: SupplyKey, qty: number) => {
    const msg = onBuy(key, qty);
    if (msg) setFeedback(msg);
  };

  return (
    <main className="min-h-screen bg-black text-[#33FF33] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-5xl crt-frame p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#198019] pb-2">
          <div>
            <h1 className="font-pixel text-sm sm:text-base text-[#FFB000]">
              THE CAMPUS BOOKSTORE
            </h1>
            <p className="text-lg text-[#33FF33]">
              Student: {state.playerName} · Major: {MAJORS[state.majorId].name}
            </p>
          </div>
          <div className="text-right">
            <div className="font-pixel text-[10px] text-[#FFB000]">DINING / CASH</div>
            <div className="font-pixel text-lg text-[#33FF33] tabular-nums" data-testid="bookstore-cash">
              ${state.cash}
            </div>
          </div>
        </div>

        <PixelSceneViewport
          scene="bookstore"
          semesterLabel={isMidGameRestock ? `SEMESTER ${state.semester} RESTOCK` : 'PRE-FRESHMAN FALL'}
          caption="STOCK UP ON PROVISIONS"
        />

        {/* Inventory Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {BOOKSTORE_ITEMS.map((item) => {
            const owned = state.supplies[item.key];
            const canBuyOne = state.cash >= item.price;
            const canBuyFive = state.cash >= item.price * 5;
            return (
              <div
                key={item.key}
                className="border border-[#198019] p-3 flex flex-col justify-between gap-2.5 bg-[#020802]"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-xs text-[#FFB000]">{item.name}</span>
                    <span className="text-lg text-[#FFB000] tabular-nums">
                      Owned: {owned}
                    </span>
                  </div>
                  <div className="text-base text-[#33FF33] tabular-nums">
                    Price: ${item.price}/{item.unit}
                  </div>
                  <p className="text-base text-[#33FF33] opacity-90">{item.effectSummary}</p>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={!canBuyOne}
                    onClick={() => handleBuy(item.key, 1)}
                    aria-label={`Buy 1 ${item.name}`}
                    className="pixel-btn px-3 py-1.5 font-pixel text-[10px] whitespace-nowrap"
                  >
                    +1 (${item.price})
                  </button>
                  {item.price <= 15 && (
                    <button
                      type="button"
                      disabled={!canBuyFive}
                      onClick={() => handleBuy(item.key, 5)}
                      aria-label={`Buy 5 ${item.name}`}
                      className="pixel-btn-amber px-3 py-1.5 font-pixel text-[10px] whitespace-nowrap"
                    >
                      +5 (${item.price * 5})
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Status Message */}
        <div className="border border-[#FFB000] px-3 py-2 text-[#FFB000] text-lg" data-testid="bookstore-feedback">
          &gt; {feedback}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#198019]">
          <span className="text-lg text-[#33FF33]">
            Dormmates: {state.dormmates.join(', ')}
          </span>
          <button
            type="button"
            onClick={onContinue}
            className="pixel-btn px-6 py-3 font-pixel text-xs sm:text-sm whitespace-nowrap"
          >
            {isMidGameRestock ? 'RETURN TO CAMPUS >' : 'BEGIN FRESHMAN FALL >'}
          </button>
        </div>
      </div>
    </main>
  );
};
