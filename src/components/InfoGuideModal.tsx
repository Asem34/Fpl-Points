import React from 'react';
import { X, Swords, Shield, Sparkles, BookOpen } from 'lucide-react';

interface InfoGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InfoGuideModal: React.FC<InfoGuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#141414]/70 flex items-center justify-center p-4 overflow-y-auto font-mono">
      <div className="bg-[#E4E3E0] border border-[#141414] max-w-2xl w-full p-6 relative text-[#141414] my-8 shadow-2xl">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 bg-[#D0CFCD] hover:bg-[#141414] hover:text-[#E4E3E0] border border-[#141414] text-[#141414] transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6 border-b border-[#141414]/20 pb-4">
          <div className="p-2.5 bg-[#141414] text-[#E4E3E0]">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-[#141414] uppercase">How FotMob xG / xGC FDR Works</h2>
            <p className="text-xs text-[#141414]/70">Understanding Offensive vs Defensive Fixture Difficulty</p>
          </div>
        </div>

        <div className="space-y-4 text-xs text-[#141414]">
          
          {/* Section 1 */}
          <div className="bg-[#F0EFEF] p-4 border border-[#141414]">
            <h3 className="text-sm font-bold text-[#141414] flex items-center gap-2 mb-2 uppercase">
              <Swords className="w-4 h-4 text-[#141414]" />
              1. Offensive FDR (Expected Goals Conceded / xGC)
            </h3>
            <p className="text-[#141414]/90 leading-relaxed">
              When evaluating an attacking player (Forward or Midfielder), you care about how vulnerable the opponent's defense is. We scrape <strong>FotMob's team expected goals conceded (xGC)</strong> per match:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1 text-[#141414]/80 pl-2">
              <li>High Opponent xGC (e.g. 1.8+ per match) = Weak opponent defense = <strong className="text-[#1b4332]">Low Offensive FDR (FDR 1 or 2 - Green)</strong>.</li>
              <li>Low Opponent xGC (e.g. 0.8 per match) = Strong opponent defense = <strong className="text-[#b7094c]">High Offensive FDR (FDR 4 or 5 - Red)</strong>.</li>
            </ul>
          </div>

          {/* Section 2 */}
          <div className="bg-[#F0EFEF] p-4 border border-[#141414]">
            <h3 className="text-sm font-bold text-[#141414] flex items-center gap-2 mb-2 uppercase">
              <Shield className="w-4 h-4 text-[#141414]" />
              2. Defensive FDR (Expected Goals / xG)
            </h3>
            <p className="text-[#141414]/90 leading-relaxed">
              When evaluating a defensive player (Defender or Goalkeeper) for Clean Sheet potential, you care about how dangerous the opponent's attack is. We fetch <strong>FotMob's team expected goals (xG)</strong> per match:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1 text-[#141414]/80 pl-2">
              <li>Low Opponent xG (e.g. 1.0 per match) = Weak opponent attack = <strong className="text-[#1b4332]">Low Defensive FDR (FDR 1 or 2 - High Clean Sheet Odds)</strong>.</li>
              <li>High Opponent xG (e.g. 2.2 per match) = Elite opponent attack = <strong className="text-[#b7094c]">High Defensive FDR (FDR 4 or 5 - Red)</strong>.</li>
            </ul>
          </div>

          {/* Section 3 */}
          <div className="bg-[#F0EFEF] p-4 border border-[#141414]">
            <h3 className="text-sm font-bold text-[#141414] flex items-center gap-2 mb-2 uppercase">
              <Sparkles className="w-4 h-4 text-[#141414]" />
              3. Home / Away Adjustment & Continuous Rating
            </h3>
            <p className="text-[#141414]/90 leading-relaxed">
              Teams perform significantly better at home. The model applies a customizable Home/Away modifier (default 15%), making home fixtures slightly easier and away fixtures slightly harder.
            </p>
          </div>

          {/* Section 4: Best Attackers Model */}
          <div className="bg-[#F0EFEF] p-4 border border-[#141414]">
            <h3 className="text-sm font-bold text-[#141414] flex items-center gap-2 mb-2 uppercase">
              <span className="text-[#fb8500]">🔥</span>
              4. Best Attackers Model (FotMob xG + xA /90)
            </h3>
            <p className="text-[#141414]/90 leading-relaxed">
              We scrape player-level <strong>xG + xA per 90</strong> from FotMob. The model pairs individual underlying threat with their club's projected goals in each round:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1 text-[#141414]/80 pl-2">
              <li><strong>Player Rating (0–99):</strong> Composite of individual xG+xA/90 quality (45%), upcoming fixture schedule ease (35%), and minutes security (20%).</li>
              <li><strong>Projected Points:</strong> Built from match appearance security + scaled goal/assist returns + bonus/awards.</li>
            </ul>
          </div>

          {/* Section 5: UCL Fantasy (Champions League) Mode */}
          <div className="bg-[#F0EFEF] p-4 border border-[#141414]">
            <h3 className="text-sm font-bold text-[#141414] flex items-center gap-2 mb-2 uppercase">
              <span>🏆</span>
              5. UCL Fantasy (Champions League) Mode
            </h3>
            <p className="text-[#141414]/90 leading-relaxed">
              You can toggle between <strong>Premier League (FPL)</strong> and <strong>Champions League (UCL Fantasy)</strong> via the top switcher:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1 text-[#141414]/80 pl-2">
              <li><strong>36-Team League Phase:</strong> Covers all 36 clubs across Matchdays 1 to 8 (144 total fixtures).</li>
              <li><strong>FotMob UCL Team xG & xGC:</strong> Opponent defensive concession rates determine which attackers enjoy the best fixture runs.</li>
              <li><strong>UCL Best Attackers:</strong> Rates 500+ Champions League attackers using official FotMob tournament metrics.</li>
            </ul>
          </div>

          {/* Rating Legend */}
          <div className="border-t border-[#141414]/20 pt-3">
            <h4 className="font-bold text-[#141414] mb-2 uppercase">Color Code Legend:</h4>
            <div className="grid grid-cols-5 gap-2 text-center text-[10px] font-bold">
              <div className="bg-[#1b4332] p-2 text-white border border-[#141414]">1 - Very Easy</div>
              <div className="bg-[#40916c] p-2 text-white border border-[#141414]">2 - Easy</div>
              <div className="bg-[#d0cfcd] p-2 text-[#141414] border border-[#141414]">3 - Moderate</div>
              <div className="bg-[#fb8500] p-2 text-[#141414] border border-[#141414]">4 - Hard</div>
              <div className="bg-[#b7094c] p-2 text-white border border-[#141414]">5 - Very Hard</div>
            </div>
          </div>

        </div>

        <div className="mt-6 pt-4 border-t border-[#141414]/20 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#141414] text-[#E4E3E0] font-bold text-xs hover:bg-[#2b2a2a] transition"
          >
            Got It
          </button>
        </div>

      </div>
    </div>
  );
};
