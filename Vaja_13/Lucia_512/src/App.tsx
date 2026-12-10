
import { useEffect, useRef, useState } from 'react';
import './App.css';

type TimerMode = 'focus' | 'break';

function App() {
  const [petName, setPetName] = useState(
    () => localStorage.getItem('petName') || 'Mochi'
  );

  useEffect(() => {
    localStorage.setItem('petName', petName);
  }, [petName]);

  const [selectedTime, setSelectedTime] = useState(() => {
    const saved = localStorage.getItem('selectedTime');
    return saved !== null ? Number(saved) : 30;
  });

  useEffect(() => {
    localStorage.setItem('selectedTime', String(selectedTime));
  }, [selectedTime]);

  const [purchasedItems, setPurchasedItems] = useState<string[]>(() => {
    const saved = localStorage.getItem('purchasedItems');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('purchasedItems', JSON.stringify(purchasedItems));
  }, [purchasedItems]);

  const [timeLeft, setTimeLeft] = useState(() => {
    const saved = localStorage.getItem('selectedTime');
    const minutes = saved !== null ? Number(saved) : 30;
    return minutes * 60;
  });

  const [breakDuration, setBreakDuration] = useState(() => {
    const saved = localStorage.getItem('breakDuration');
    return saved !== null ? Number(saved) : 5;
  });

  useEffect(() => {
    localStorage.setItem('breakDuration', String(breakDuration));
  }, [breakDuration]);

  const [coins, setCoins] = useState(
    () => Number(localStorage.getItem('coins')) || 0
  );

  useEffect(() => {
    localStorage.setItem('coins', String(coins));
  }, [coins]);

  const [happiness, setHappiness] = useState(() => {
    const saved = localStorage.getItem('happiness');
    return saved !== null ? Number(saved) : 80;
  });

  useEffect(() => {
    localStorage.setItem('happiness', String(happiness));
  }, [happiness]);

  const [health, setHealth] = useState(() => {
    const saved = localStorage.getItem('health');
    return saved !== null ? Number(saved) : 100;
  });

  useEffect(() => {
    localStorage.setItem('health', String(health));
  }, [health]);

  const [totalFocusMinutes, setTotalFocusMinutes] = useState(() => {
    const saved = localStorage.getItem('totalFocusMinutes');
    return saved !== null ? Number(saved) : 0;
  });

  useEffect(() => {
    localStorage.setItem('totalFocusMinutes', String(totalFocusMinutes));
  }, [totalFocusMinutes]);

  const [completedFocusSessions, setCompletedFocusSessions] = useState(() => {
    const saved = localStorage.getItem('completedFocusSessions');
    return saved !== null ? Number(saved) : 0;
  });

  useEffect(() => {
    localStorage.setItem('completedFocusSessions', String(completedFocusSessions));
  }, [completedFocusSessions]);

  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<TimerMode>('focus');
  const [message, setMessage] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [storeOpen, setStoreOpen] = useState(false);
  const [isDisappointed, setIsDisappointed] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const disappointmentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (disappointmentTimerRef.current) {
      clearTimeout(disappointmentTimerRef.current);
    }
  }, []);

  const rewards: Record<number, number> = {
    30: 5,
    45: 7,
    60: 10,
  };

  const breaks: Record<number, number> = {
    30: 5,
    45: 10,
    60: 15,
  };

  const playBell = () => {
    const audioContext = audioContextRef.current;
    if (!audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(
      880,
      audioContext.currentTime
    );
    oscillator.frequency.exponentialRampToValueAtTime(
      660,
      audioContext.currentTime + 0.5
    );

    gain.gain.setValueAtTime(0.2, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + 0.6
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.6);
  };

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTimeLeft((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning || timeLeft !== 0) return;

    playBell();

    if (mode === 'focus') {
      setTotalFocusMinutes((previous) => previous + selectedTime);
      setCompletedFocusSessions((previous) => previous + 1);

      const reward =
        rewards[selectedTime] ?? Math.max(1, Math.round(selectedTime / 6));

      setCoins((previous) => previous + reward);
      setHappiness((previous) => Math.min(previous + 10, 100));
      setHealth((previous) => Math.min(previous + 5, 100));
      setMessage(`Amazing! ${petName} earned ${reward} coins! 🐶`);

      setMode('break');
      setTimeLeft(breakDuration * 60);
    } else {
      setIsRunning(false);
      setMode('focus');
      setTimeLeft(selectedTime * 60);
      setMessage('Break completed! Ready for another focus session? 💗');
    }
  }, [timeLeft, isRunning, mode, selectedTime, petName, breakDuration]);

  const startTimer = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }

    void audioContextRef.current.resume();

    if (timeLeft === 0) {
      setTimeLeft(
        mode === 'focus'
          ? selectedTime * 60
          : breakDuration * 60
      );
    }

    setMessage('');
    setIsRunning(true);
  };

  const giveUp = () => {
    if (mode !== 'focus') return;

    setIsRunning(false);
    setTimeLeft(selectedTime * 60);
    setHappiness((previous) => Math.max(previous - 15, 0));
    setHealth((previous) => Math.max(previous - 5, 0));
    setIsDisappointed(true);
    if (disappointmentTimerRef.current) {
      clearTimeout(disappointmentTimerRef.current);
    }
    disappointmentTimerRef.current = setTimeout(() => {
      setIsDisappointed(false);
    }, 2500);
    setMessage('Oh no! Your little friend is sad. No coins this time. 💗');
  };

  const chooseTime = (time: number) => {
    if (isRunning || mode === 'break') return;

    setSelectedTime(time);
    setBreakDuration(breaks[time]);
    setTimeLeft(time * 60);
    setMessage('');
  };

  const buyItem = (item: string, price: number) => {
    if (purchasedItems.includes(item)) return;

    if (coins < price) {
      setMessage('Not enough coins! Keep focusing! 💗');
      return;
    }

    setCoins((previous) => previous - price);
    setPurchasedItems((previous) => [...previous, item]);
    setMessage(`${item} purchased! Mochi is so happy! 🐶`);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <main className="app">
      <header className="header">
        <div className="brand-lockup">
          <div className="brand-mark">♡</div>
          <div>
            <div className="logo">little paws</div>
            <span className="brand-caption">YOUR GENTLE STUDY SPACE</span>
          </div>
        </div>
        <div className="header-actions">
          <button className="store-button" onClick={() => setStoreOpen(!storeOpen)}>
            🛍️ <span>Pet Store</span>
          </button>
          <button
            className="settings-button"
            aria-label="Open settings"
            onClick={() => setSettingsOpen(!settingsOpen)}
          >
            ☰
          </button>
        </div>
      </header>

      {storeOpen && (
        <section className="store">
          <div className="store-header">
            <h2>🐾 Mochi's Pet Store</h2>
            <button onClick={() => setStoreOpen(false)}>✕</button>
          </div>

          <p>Little treats for your little friend! 💗</p>

          <div className="store-grid">
            {[
              { name: 'Teddy Bear', emoji: '🧸', price: 20 },
              { name: 'Food Bowl', emoji: '🥣', price: 30 },
              { name: 'Pink Bow', emoji: '🎀', price: 15 },
              { name: 'Cozy Bed', emoji: '🛏️', price: 50 },
              { name: 'Rubber Duck', emoji: '🦆', price: 25 },
              { name: 'Paw Necklace', emoji: '📿', price: 40 },
            ].map((item) => (
              <div className="store-item" key={item.name}>
                <div className="store-emoji">{item.emoji}</div>
                <h3>{item.name}</h3>
                <p>🪙 {item.price} coins</p>

                <button
                  disabled={
                    purchasedItems.includes(item.name) ||
                    coins < item.price
                  }
                  onClick={() => buyItem(item.name, item.price)}
                >
                  {purchasedItems.includes(item.name) ? 'Owned ✓' : 'Buy'}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {settingsOpen && (
        <section className="settings-menu">
          <h3>Settings ⚙️</h3>
          <p>Make your little paws feel at home! 🐾</p>

          <label htmlFor="custom-time">Focus duration (minutes)</label>
          <input
            id="custom-time"
            type="number"
            min="1"
            max="180"
            value={selectedTime}
            disabled={isRunning}
            onChange={(event) => {
              const value = Number(event.target.value);
              if (value >= 1 && value <= 180) {
                setSelectedTime(value);
                setTimeLeft(value * 60);
              }
            }}
          />

          <label htmlFor="custom-break">Break duration (minutes)</label>
          <input
            id="custom-break"
            type="number"
            min="1"
            max="60"
            value={breakDuration}
            onChange={(event) => {
              const value = Number(event.target.value);
              if (value >= 1 && value <= 60) {
                setBreakDuration(value);
              }
            }}
          />

          <button onClick={() => setSettingsOpen(false)}>
            Close
          </button>
        </section>
      )}

      <section className="welcome">
        <div>
          <p className="subtitle">A little focus, a little love</p>
          <h1>Make room for deep work.</h1>
          <p>Settle in, take a breath, and let Mochi keep you company.</p>
        </div>
        <div className="welcome-note"><span>✦</span> Small steps make lovely things.</div>
      </section>

      <div className="workspace-grid">
      <section className={`timer-card ${mode === 'break' ? 'break-card' : ''}`}>
        <div className={`mode-label ${mode === 'break' ? 'break-label' : ''}`}>
          <span className="mode-dot" /> {mode === 'focus' ? 'FOCUS SESSION' : 'REST & RESET'}
        </div>

        <div className="timer">
          {String(minutes).padStart(2, '0')}:
          {String(seconds).padStart(2, '0')}
        </div>

        {mode === 'focus' ? (
          <div className="presets">
            {[30, 45, 60].map((time) => (
              <button
                key={time}
                className={selectedTime === time ? 'preset active' : 'preset'}
                onClick={() => chooseTime(time)}
                disabled={isRunning}
              >
                {time} min
              </button>
            ))}
          </div>
        ) : (
          <p className="break-info">
            Time to relax and recharge! 🌸
          </p>
        )}

        <button
          className="start-button"
          onClick={isRunning ? () => setIsRunning(false) : startTimer}
        >
          {isRunning
            ? 'Ⅱ Pause'
            : mode === 'break'
              ? '♡ Start break'
              : timeLeft < selectedTime * 60
                ? '♡ Resume'
                : '♡ Start focusing'}
        </button>

        {mode === 'focus' && (
          <button className="give-up-button" onClick={giveUp}>
            Give up
          </button>
        )}

        {message && <p className="message" role="status">{message}</p>}
      </section>

      <section className="pet-card">
        <div className="pet-card-heading"><span>YOUR STUDY COMPANION</span><span className="pet-status">● HERE WITH YOU</span></div>
        <div className={`pet-illustration mood-${happiness < 35 || health < 35 ? 'sad' : happiness < 70 || health < 60 ? 'concerned' : 'happy'}${isDisappointed ? ' disappointed' : ''}`}>
          <div>
            {isDisappointed || happiness < 35 || health < 35
              ? '🥺'
              : happiness < 70 || health < 60
                ? '🐕'
                : '🐶'}
          </div>

          {purchasedItems.includes('Pink Bow') && <span>🎀</span>}
          {purchasedItems.includes('Paw Necklace') && <span>📿</span>}
          {purchasedItems.includes('Teddy Bear') && <span>🧸</span>}
          {purchasedItems.includes('Rubber Duck') && <span>🦆</span>}
          {purchasedItems.includes('Food Bowl') && <span>🥣</span>}
          {purchasedItems.includes('Cozy Bed') && <span>🛏️</span>}
        </div>

        <h2>Meet {petName || 'your friend'}.</h2>

        <p>
          {happiness >= 70
            ? `${petName} is happy to be with you! 💗`
            : happiness >= 35
              ? `${petName} needs a little love! 🌸`
              : `${petName} is feeling sad. Give her some love! 🥺`}
        </p>

        <label htmlFor="pet-name">Your pet's name</label>
        <input
          id="pet-name"
          value={petName}
          onChange={(event) => setPetName(event.target.value)}
        />

        <div className="coins">🪙 {coins} coins</div>

        <div className="pet-stats">
          <div className="stat">
            <span>Happiness 💗</span>
            <div className="stat-bar">
              <div
                className="stat-fill happiness-fill"
                style={{ width: `${happiness}%` }}
              />
            </div>
            <small>{happiness}/100</small>
          </div>

          <div className="stat">
            <span>Health 🌿</span>
            <div className="stat-bar">
              <div
                className="stat-fill health-fill"
                style={{ width: `${health}%` }}
              />
            </div>
            <small>{health}/100</small>
          </div>
        </div>
      </section>
      </div>

      <section className="statistics-section" aria-label="Study statistics">
        <div className="section-heading"><div><p className="eyebrow">YOUR PROGRESS</p><h2>Study statistics</h2></div><span>Saved on this device</span></div>
        <div className="statistics-grid">
          <article className="study-statistics"><span className="stat-icon">◷</span><div><p>Total focus time</p><strong>{totalFocusMinutes} <small>min</small></strong></div></article>
          <article className="study-statistics"><span className="stat-icon sessions-icon">✦</span><div><p>Completed sessions</p><strong>{completedFocusSessions} <small>sessions</small></strong></div></article>
        </div>
      </section>

      <footer>Made with ♡ for your little goals</footer>
    </main>
  );
}

export default App;
