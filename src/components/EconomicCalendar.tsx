import React from 'react';
import { EconomicEvent, ThemeMode } from '../types';
import { Calendar, Clock, AlertCircle } from 'lucide-react';

interface EconomicCalendarProps {
  events: EconomicEvent[];
  theme: ThemeMode;
}

export const EconomicCalendar: React.FC<EconomicCalendarProps> = ({ events, theme }) => {
  const isDark = theme === 'dark';

  return (
    <section className="mb-14" id="calendar">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className={`text-xl font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            <Calendar className="w-5 h-5 text-blue-500" />
            <span>Economic Calendar</span>
          </h3>
          <p className={`text-xs ${isDark ? 'text-[#787b86]' : 'text-gray-500'}`}>
            Key macroeconomic releases, central bank decisions & inflation data
          </p>
        </div>
      </div>

      <div className={`rounded-2xl border shadow-xs overflow-hidden ${
        isDark ? 'bg-[#1e222d] border-[#2a2e39]' : 'bg-white border-gray-100'
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className={`border-b text-[10px] font-bold uppercase tracking-wider ${
              isDark ? 'bg-[#171b26] border-[#2a2e39] text-[#787b86]' : 'bg-gray-50/70 border-gray-100 text-gray-500'
            }`}>
              <tr>
                <th className="py-3 px-4">Time & Country</th>
                <th className="py-3 px-4">Impact</th>
                <th className="py-3 px-4">Event</th>
                <th className="py-3 px-4 text-right">Actual</th>
                <th className="py-3 px-4 text-right">Consensus</th>
                <th className="py-3 px-4 text-right">Previous</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-[#2a2e39]' : 'divide-gray-100'}`}>
              {events.map((ev) => (
                <tr key={ev.id} className={`transition-colors ${isDark ? 'hover:bg-[#131722]/50' : 'hover:bg-gray-50/80'}`}>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-base">{ev.flag}</span>
                      <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{ev.date}, {ev.time}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        ev.impact === 'High'
                          ? isDark ? 'bg-red-500/20 text-red-400' : 'bg-red-100 text-red-800'
                          : ev.impact === 'Medium'
                          ? isDark ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-800'
                          : isDark ? 'bg-[#2a2e39] text-[#787b86]' : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {ev.impact}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{ev.title}</div>
                    <div className={`text-[11px] ${isDark ? 'text-[#787b86]' : 'text-gray-400'}`}>{ev.country}</div>
                  </td>
                  <td className={`py-3.5 px-4 text-right font-mono font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {ev.actual || <span className="text-gray-400 font-normal">Pending</span>}
                  </td>
                  <td className={`py-3.5 px-4 text-right font-mono ${isDark ? 'text-[#787b86]' : 'text-gray-600'}`}>
                    {ev.consensus}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-gray-400">
                    {ev.previous}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
