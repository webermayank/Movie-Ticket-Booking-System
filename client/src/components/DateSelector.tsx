interface DateSelectorProps {
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
  daysCount?: number;
}

function formatDay(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
}

function formatDate(date: Date): number {
  return date.getDate();
}

function toDateString(date: Date): string {
  return date.toISOString().split('T')[0];
}

export default function DateSelector({ selectedDate, onSelectDate, daysCount = 7 }: DateSelectorProps) {
  const today = new Date();
  const days = Array.from({ length: daysCount }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return d;
  });

  return (
    <div
      id="date-selector"
      style={{
        display: 'flex',
        gap: '8px',
        overflowX: 'auto',
        paddingBottom: '4px',
      }}
      className="scrollbar-hide"
    >
      {days.map((day) => {
        const dateStr = toDateString(day);
        const isSelected = selectedDate === dateStr;
        return (
          <button
            key={dateStr}
            id={`date-${dateStr}`}
            onClick={() => onSelectDate(dateStr)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '2px',
              padding: '8px 12px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: isSelected ? '#5B4CFF' : 'transparent',
              color: isSelected ? 'white' : '#6B7280',
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'background-color 0.2s, color 0.2s',
              minWidth: '44px',
            }}
          >
            <span style={{ fontSize: '10px', fontWeight: 500 }}>{formatDay(day)}</span>
            <span style={{ fontSize: '16px', fontWeight: 700 }}>{formatDate(day)}</span>
          </button>
        );
      })}
    </div>
  );
}
