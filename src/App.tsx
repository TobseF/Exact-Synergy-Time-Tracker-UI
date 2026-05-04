import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Copy, Download, Check, Calendar as CalendarIcon, Settings, X } from 'lucide-react';

// --- Helper Functions for Holiday Calculation ---

// Gauss algorithm to calculate Easter Sunday for a given year
const getEasterDate = (year: number): Date => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1; // 0-indexed month
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
};

// Format Date object to "YYYY-MM-DD"
const formatDateKey = (date: Date): string => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

// Add specific amount of days to a date
const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

interface Holiday {
  name: string;
  active: boolean;
}

type HolidaysMap = Record<string, Holiday>;

// Generate standard public holidays for Baden-Württemberg
const generateBWHolidays = (year: number): HolidaysMap => {
  const easter = getEasterDate(year);
  
  return {
    [`${year}-01-01`]: { name: "Neujahr", active: true },
    [`${year}-01-06`]: { name: "Heilige Drei Könige", active: true },
    [formatDateKey(addDays(easter, -2))]: { name: "Karfreitag", active: true },
    [formatDateKey(addDays(easter, 1))]: { name: "Ostermontag", active: true },
    [`${year}-05-01`]: { name: "Tag der Arbeit", active: true },
    [formatDateKey(addDays(easter, 39))]: { name: "Christi Himmelfahrt", active: true },
    [formatDateKey(addDays(easter, 50))]: { name: "Pfingstmontag", active: true },
    [formatDateKey(addDays(easter, 60))]: { name: "Fronleichnam", active: true },
    [`${year}-10-03`]: { name: "Tag der Deutschen Einheit", active: true },
    [`${year}-11-01`]: { name: "Allerheiligen", active: true },
    [`${year}-12-25`]: { name: "1. Weihnachtsfeiertag", active: true },
    [`${year}-12-26`]: { name: "2. Weihnachtsfeiertag", active: true },
  };
};

export default function App() {
  // State for currently viewed month and year
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // State to store manually marked vacation/off days ("YYYY-MM-DD")
  const [vacationDays, setVacationDays] = useState<Set<string>>(new Set());
  
  // UI states
  const [copied, setCopied] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Extract current year and month for easier usage
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Initialize holiday state for a range of years (e.g. current year +/- 5 years)
  // State is an object: { "YYYY-MM-DD": { name: "Holiday Name", active: true } }
  const [holidays, setHolidays] = useState<HolidaysMap>(() => {
    const initialHolidays: HolidaysMap = {};
    const currYear = new Date().getFullYear();
    for (let y = currYear - 5; y <= currYear + 5; y++) {
      Object.assign(initialHolidays, generateBWHolidays(y));
    }
    return initialHolidays;
  });

  // Helper to get formatted string for state tracking (e.g. "2026-03-05")
  const getDateKey = (y: number, m: number, d: number): string => {
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  };

  // Helper to format date for the CSV output list (e.g. "05-03-2026")
  const formatOutputDate = (y: number, m: number, d: number): string => {
    return `${String(d).padStart(2, '0')}-${String(m + 1).padStart(2, '0')}-${y}`;
  };

  // Helper to format date for the UI display (e.g. "05.03.2026")
  const formatUIDate = (dateString: string): string => {
    const [y, m, d] = dateString.split('-');
    return `${d}.${m}.${y}`;
  };

  // Toggle a specific day as vacation / working day
  const toggleVacationDay = (dateKey: string) => {
    setVacationDays(prev => {
      const newSet = new Set(prev);
      if (newSet.has(dateKey)) {
        newSet.delete(dateKey);
      } else {
        newSet.add(dateKey);
      }
      return newSet;
    });
  };

  // Toggle holiday active status
  const toggleHoliday = (dateKey: string) => {
    setHolidays(prev => ({
      ...prev,
      [dateKey]: { ...prev[dateKey], active: !prev[dateKey].active }
    }));
  };

  // Update holiday name
  const updateHolidayName = (dateKey: string, newName: string) => {
    setHolidays(prev => ({
      ...prev,
      [dateKey]: { ...prev[dateKey], name: newName }
    }));
  };

  // Handlers for month/year navigation
  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => setCurrentDate(new Date(year, parseInt(e.target.value), 1));
  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => setCurrentDate(new Date(parseInt(e.target.value), month, 1));

  // Get holidays specifically for the currently viewed year (for the settings panel)
  const currentYearHolidays = useMemo(() => {
    return Object.entries(holidays)
      .filter(([dateKey]) => dateKey.startsWith(year.toString()))
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB));
  }, [holidays, year]);

  // Calculate the days to display in the calendar and the final output list
  const { calendarDays, workDaysOutput } = useMemo(() => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    
    // Adjust so Monday is 0 and Sunday is 6 (Standard European week)
    const emptyDaysBefore = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

    const calDays: any[] = [];
    const workList: string[] = [];

    // Fill empty cells for days from the previous month
    for (let i = 0; i < emptyDaysBefore; i++) {
      calDays.push({ type: 'empty', id: `empty-${i}` });
    }

    // Fill actual days of the month
    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, month, d);
      const dayOfWeek = dateObj.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const dateKey = getDateKey(year, month, d);
      
      const holidayData = holidays[dateKey];
      const isHoliday = holidayData?.active;
      const holidayName = holidayData?.name;
      
      const isVacation = vacationDays.has(dateKey);
      
      const isWorkday = !isWeekend && !isVacation && !isHoliday;

      calDays.push({
        type: 'day',
        day: d,
        dateKey,
        isWeekend,
        isVacation,
        isHoliday,
        holidayName,
        isWorkday
      });

      // Add to output text if it's a regular workday
      if (isWorkday) {
        workList.push(formatOutputDate(year, month, d));
      }
    }

    return { calendarDays: calDays, workDaysOutput: workList.join('\n') };
  }, [year, month, vacationDays, holidays]);

  // Copy output to clipboard (Fallback method for iFrame compatibility)
  const handleCopy = () => {
    const textArea = document.createElement("textarea");
    textArea.value = workDaysOutput;
    textArea.style.position = "fixed";
    textArea.style.top = "0";
    textArea.style.left = "0";
    textArea.style.opacity = "0";

    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      document.execCommand('copy');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    } finally {
      document.body.removeChild(textArea);
    }
  };

  // Download output as a .csv file
  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([workDaysOutput], { type: 'text/csv' });
    element.href = URL.createObjectURL(file);
    element.download = 'arbeitstage.csv';
    document.body.appendChild(element); // Required for FireFox
    element.click();
    document.body.removeChild(element);
  };

  // Static arrays for localization
  const monthNames = [
    "Januar", "Februar", "März", "April", "Mai", "Juni",
    "Juli", "August", "September", "Oktober", "November", "Dezember"
  ];
  const weekDays = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
  
  // Generate a range of years for the dropdown
  const yearsList = Array.from({ length: 11 }, (_, i) => new Date().getFullYear() - 5 + i);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 font-sans text-gray-800">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-5xl overflow-hidden flex flex-col md:flex-row">
        
        {/* Left Column: Calendar UI & Settings */}
        <div className="flex-1 p-6 border-b md:border-b-0 md:border-r border-gray-200 overflow-y-auto max-h-[90vh]">
          <div className="flex justify-between items-center mb-6 text-indigo-600">
            <div className="flex items-center space-x-2">
              <CalendarIcon size={24} />
              <h1 className="text-xl font-bold">Arbeitstage ermitteln</h1>
            </div>
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2 rounded-lg transition-colors ${showSettings ? 'bg-indigo-100 text-indigo-800' : 'hover:bg-gray-100 text-gray-500'}`}
              title="Feiertage verwalten"
            >
              {showSettings ? <X size={20} /> : <Settings size={20} />}
            </button>
          </div>
          
          <p className="text-sm text-gray-500 mb-6">
            Klicke auf einen grünen Arbeitstag, um ihn als Urlaubstag zu markieren. Feiertage (BW) werden automatisch ausgelassen.
          </p>

          {/* Settings Panel for Holidays */}
          {showSettings && (
            <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg shadow-inner">
              <h3 className="text-sm font-bold text-gray-700 mb-3 border-b pb-2">
                Gesetzliche Feiertage {year} (Baden-Württemberg)
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                {currentYearHolidays.map(([dateKey, data]) => (
                  <div key={dateKey} className="flex items-center space-x-3 text-sm bg-white p-2 rounded border border-gray-100 shadow-sm">
                    <input 
                      type="checkbox" 
                      checked={data.active} 
                      onChange={() => toggleHoliday(dateKey)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-gray-300 cursor-pointer"
                      title="Feiertag aktivieren/deaktivieren"
                    />
                    <span className="w-20 font-mono text-gray-500 text-xs">{formatUIDate(dateKey)}</span>
                    <input 
                      type="text"
                      value={data.name}
                      onChange={(e) => updateHolidayName(dateKey, e.target.value)}
                      className="flex-1 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-indigo-500 focus:outline-none transition-colors py-1"
                      placeholder="Name des Feiertags"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Month & Year Navigation */}
          <div className="flex justify-between items-center mb-4 bg-gray-50 p-2 rounded-lg border border-gray-200">
            <button 
              onClick={handlePrevMonth}
              className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              title="Vorheriger Monat"
            >
              <ChevronLeft size={20} className="text-gray-600" />
            </button>
            
            <div className="flex space-x-2">
              <select 
                value={month} 
                onChange={handleMonthChange}
                className="bg-white border border-gray-300 text-gray-700 rounded-md py-1 px-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                {monthNames.map((m, index) => (
                  <option key={index} value={index}>{m}</option>
                ))}
              </select>
              <select 
                value={year} 
                onChange={handleYearChange}
                className="bg-white border border-gray-300 text-gray-700 rounded-md py-1 px-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                {yearsList.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <button 
              onClick={handleNextMonth}
              className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              title="Nächster Monat"
            >
              <ChevronRight size={20} className="text-gray-600" />
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {weekDays.map(day => (
              <div key={day} className="text-xs font-semibold text-gray-400 py-2">
                {day}
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((cell) => {
              if (cell.type === 'empty') {
                return <div key={cell.id} className="h-10"></div>; // Empty placeholder
              }

              // Determine classes and hover title based on day status
              let baseClasses = "h-10 w-full rounded-md flex items-center justify-center text-sm font-medium transition-all select-none ";
              let hoverTitle = "";
              
              if (cell.isWeekend) {
                baseClasses += "bg-gray-100 text-gray-400 cursor-not-allowed";
                hoverTitle = "Wochenende";
              } else if (cell.isHoliday) {
                // Style for public holidays
                baseClasses += "bg-blue-100 text-blue-700 border border-blue-300 shadow-sm cursor-pointer hover:bg-blue-200 hover:border-blue-400";
                hoverTitle = `Feiertag: ${cell.holidayName} (Klicken zum Deaktivieren)`;
              } else if (cell.isVacation) {
                baseClasses += "bg-orange-100 text-orange-700 border-2 border-orange-300 shadow-sm cursor-pointer hover:bg-orange-200 hover:border-orange-400";
                hoverTitle = "Urlaub / Frei (Klicken zum Entfernen)";
              } else if (cell.isWorkday) {
                baseClasses += "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-pointer hover:bg-emerald-100 hover:border-emerald-300";
                hoverTitle = "Arbeitstag (Klicken für Urlaub)";
              }

              // Click handler: Toggle holiday status if it's a holiday day, otherwise toggle normal vacation
              const handleDayClick = () => {
                if (cell.isHoliday || (holidays[cell.dateKey] && cell.isHoliday)) {
                   // If it's a holiday in our DB, toggling it via calendar removes it from being a holiday
                   toggleHoliday(cell.dateKey);
                } else {
                   toggleVacationDay(cell.dateKey);
                }
              };

              return (
                <button
                  key={cell.dateKey}
                  disabled={cell.isWeekend}
                  onClick={handleDayClick}
                  className={baseClasses}
                  title={hoverTitle}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>
          
          {/* Legend */}
          <div className="flex flex-wrap gap-4 mt-6 text-xs text-gray-500 justify-center">
            <div className="flex items-center"><div className="w-3 h-3 bg-emerald-100 border border-emerald-300 rounded mr-1"></div> Arbeitstag</div>
            <div className="flex items-center"><div className="w-3 h-3 bg-blue-100 border border-blue-300 rounded mr-1"></div> Feiertag</div>
            <div className="flex items-center"><div className="w-3 h-3 bg-orange-100 border border-orange-300 rounded mr-1"></div> Urlaub</div>
            <div className="flex items-center"><div className="w-3 h-3 bg-gray-100 rounded mr-1"></div> Wochenende</div>
          </div>
        </div>

        {/* Right Column: Output List & Actions */}
        <div className="w-full md:w-80 bg-gray-50 p-6 flex flex-col border-t md:border-t-0">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Ergebnis Liste</h2>
          
          <div className="flex-1 flex flex-col">
            <textarea
              readOnly
              value={workDaysOutput}
              className="flex-1 w-full bg-white border border-gray-300 rounded-lg p-3 text-sm font-mono text-gray-700 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4"
              placeholder="Die berechneten Arbeitstage erscheinen hier..."
            ></textarea>
            
            <div className="flex flex-col space-y-2">
              <div className="text-xs text-gray-500 mb-1 text-center">
                {workDaysOutput ? `${workDaysOutput.split('\n').length} Arbeitstage gefunden` : '0 Arbeitstage'}
              </div>
              
              <button
                onClick={handleCopy}
                disabled={!workDaysOutput}
                className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white py-2 px-4 rounded-lg font-medium transition-colors w-full"
              >
                {copied ? <Check size={18} /> : <Copy size={18} />}
                <span>{copied ? 'Kopiert!' : 'In Zwischenablage kopieren'}</span>
              </button>
              
              <button
                onClick={handleDownload}
                disabled={!workDaysOutput}
                className="flex items-center justify-center space-x-2 bg-white hover:bg-gray-50 border border-gray-300 disabled:bg-gray-100 disabled:text-gray-400 text-gray-700 py-2 px-4 rounded-lg font-medium transition-colors w-full shadow-sm"
              >
                <Download size={18} />
                <span>Als .csv herunterladen</span>
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
