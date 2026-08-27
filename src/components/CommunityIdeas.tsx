import React, { useState } from 'react';
import { CommunityIdea, ThemeMode } from '../types';
import { 
  Users, 
  ThumbsUp, 
  MessageSquare, 
  Share2, 
  TrendingUp, 
  TrendingDown, 
  ExternalLink,
  Award,
  Sparkles
} from 'lucide-react';

interface CommunityIdeasProps {
  ideas: CommunityIdea[];
  theme: ThemeMode;
  onSelectSymbol?: (symbol: string) => void;
}

export const CommunityIdeas: React.FC<CommunityIdeasProps> = ({ ideas, theme, onSelectSymbol }) => {
  const [likes, setLikes] = useState<Record<string, number>>({});
  const isDark = theme === 'dark';

  const handleLike = (id: string, initialLikes: number) => {
    setLikes((prev) => ({
      ...prev,
      [id]: (prev[id] ?? initialLikes) + 1,
    }));
  };

  return (
    <section className="mb-14" id="community">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className={`text-xl font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            <Users className="w-5 h-5 text-blue-500" />
            <span>Community Trade Ideas & Pine Script Strategies</span>
          </h3>
          <p className={`text-xs ${isDark ? 'text-[#787b86]' : 'text-gray-500'}`}>
            Top published setups, macro analysis and algorithmic indicators from verified traders
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {ideas.map((idea) => {
          const currentLikes = likes[idea.id] ?? idea.likes;
          const isBull = idea.sentiment === 'Long';

          return (
            <div
              key={idea.id}
              className={`rounded-2xl border overflow-hidden shadow-xs transition flex flex-col justify-between ${
                isDark 
                  ? 'bg-[#1e222d] border-[#2a2e39] hover:border-[#363a45]' 
                  : 'bg-white border-gray-100 hover:shadow-md'
              }`}
            >
              {/* Image Preview / Chart Setup Thumbnail */}
              <div className="relative h-44 w-full bg-gray-950 overflow-hidden group">
                <img
                  src={idea.chartImageUrl}
                  alt={idea.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-85 group-hover:scale-105 group-hover:opacity-100 transition duration-300"
                />
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <button
                    onClick={() => onSelectSymbol && onSelectSymbol(idea.symbol)}
                    className="px-2 py-0.5 rounded-md font-mono text-xs font-bold bg-black/75 text-white backdrop-blur-md shadow-md cursor-pointer hover:bg-blue-600 transition"
                  >
                    {idea.symbol}
                  </button>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                      isBull ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
                    }`}
                  >
                    {idea.sentiment}
                  </span>
                </div>
              </div>

              {/* Body */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-[10px] font-bold">
                      {idea.author.slice(0, 1)}
                    </div>
                    <span className={`text-xs font-semibold ${isDark ? 'text-[#d1d4dc]' : 'text-gray-700'}`}>
                      {idea.author}
                    </span>
                    <span className="text-[10px] opacity-40">• {idea.timeAgo}</span>
                  </div>

                  <h4 className={`font-bold text-sm leading-snug line-clamp-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {idea.title}
                  </h4>
                  <p className={`text-xs mt-1.5 line-clamp-2 ${isDark ? 'text-[#787b86]' : 'text-gray-500'}`}>
                    {idea.description}
                  </p>
                </div>

                {/* Footer Controls */}
                <div className={`flex items-center justify-between pt-3 mt-4 border-t ${
                  isDark ? 'border-[#2a2e39]' : 'border-gray-100'
                }`}>
                  <div className="flex items-center gap-3 text-xs">
                    <button
                      onClick={() => handleLike(idea.id, idea.likes)}
                      className={`flex items-center gap-1 font-mono transition cursor-pointer ${
                        isDark ? 'text-[#787b86] hover:text-blue-400' : 'text-gray-500 hover:text-blue-600'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{currentLikes}</span>
                    </button>

                    <div className={`flex items-center gap-1 font-mono opacity-60`}>
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{idea.comments}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => onSelectSymbol && onSelectSymbol(idea.symbol)}
                    className="text-xs font-bold text-blue-500 hover:underline cursor-pointer flex items-center gap-0.5"
                  >
                    <span>View Setup</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
