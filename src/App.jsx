
import { useEffect, useState } from "react";
import {
  Activity, Award, ArrowLeft, CalendarDays, Check, ChevronRight,
  Coins, Dumbbell, Flame, Home, Lock, Plus, Trophy, Users, User,
  Target, TrendingUp, Clock, MessageCircle, Send, Bot, Trash2,
  Sparkles, Zap, Shield, BarChart3
} from "lucide-react";

const EXERCISES = [
  { name: "Jumping Jacks", detail: "30 seconds" },
  { name: "Bodyweight Squats", detail: "12 repetitions" },
  { name: "Wall Push-ups", detail: "10 repetitions" },
  { name: "Standing Lunges", detail: "10 repetitions" },
  { name: "Plank Hold", detail: "20 seconds" },
];

const FRIENDS = [
  { name: "Aarav", xp: 920, initials: "A" },
  { name: "Priya", xp: 850, initials: "P" },
  { name: "Rahul", xp: 760, initials: "R" },
  { name: "Sneha", xp: 590, initials: "S" },
];

const CHALLENGES = [
  { id: "workout1", title: "Show Up", description: "Complete one workout today.", target: 1, type: "workouts", reward: 30, icon: Dumbbell },
  { id: "workout2", title: "Double Session", description: "Complete two workouts today.", target: 2, type: "workouts", reward: 50, icon: Flame },
  { id: "xp", title: "Build Momentum", description: "Earn 100 XP today.", target: 100, type: "xp", reward: 50, icon: Zap },
];

const REWARDS = [
  { id: "gold", name: "Gold Profile Frame", cost: 200, icon: "â—ˆ" },
  { id: "ember", name: "Ember Profile Frame", cost: 150, icon: "â—‡" },
  { id: "champion", name: "Champion Badge", cost: 300, icon: "â—†" },
  { id: "emerald", name: "Emerald Theme", cost: 250, icon: "â—‰" },
  { id: "star", name: "Progress Badge", cost: 100, icon: "âœ¦" },
];

function readNumber(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : Number(value);
  } catch {
    return fallback;
  }
}

function readArray(key, fallback = []) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function getToday() {
  return new Date().toLocaleDateString("en-CA");
}

function readDaily() {
  try {
    const saved = JSON.parse(localStorage.getItem("repcircle-daily"));
    if (saved?.date === getToday()) return saved;
  } catch {}
  return { date: getToday(), workouts: 0, xp: 0, claimed: [] };
}

function getRank(xp) {
  if (xp >= 2000) return { name: "Elite", next: 2500, start: 2000 };
  if (xp >= 1000) return { name: "Advanced", next: 2000, start: 1000 };
  if (xp >= 600) return { name: "Consistent", next: 1000, start: 600 };
  if (xp >= 300) return { name: "Active", next: 600, start: 300 };
  return { name: "Beginner", next: 300, start: 0 };
}

function App() {
  const [screen, setScreen] = useState("home");
  const [xp, setXp] = useState(() => readNumber("repcircle-xp", 680));
  const [coins, setCoins] = useState(() => readNumber("repcircle-coins", 450));
  const [streak] = useState(() => readNumber("repcircle-streak", 3));
  const [quest, setQuest] = useState(() => readNumber("repcircle-quest", 12));
  const [ownedRewards, setOwnedRewards] = useState(() => readArray("repcircle-owned-rewards"));
  const [activeReward, setActiveReward] = useState(() => localStorage.getItem("repcircle-active-reward") || "");
  const [daily, setDaily] = useState(readDaily);
  const [completed, setCompleted] = useState([]);
  const [workoutFinished, setWorkoutFinished] = useState(false);
  const [competeTab, setCompeteTab] = useState("leaderboard");
  const [notice, setNotice] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { role: "model", text: "Welcome to RepCircle. I'm your fitness companion. Ask me about training, exercise technique, recovery or building consistency." }
  ]);

  useEffect(() => localStorage.setItem("repcircle-xp", xp), [xp]);
  useEffect(() => localStorage.setItem("repcircle-coins", coins), [coins]);
  useEffect(() => localStorage.setItem("repcircle-quest", quest), [quest]);
  useEffect(() => localStorage.setItem("repcircle-owned-rewards", JSON.stringify(ownedRewards)), [ownedRewards]);
  useEffect(() => localStorage.setItem("repcircle-active-reward", activeReward), [activeReward]);
  useEffect(() => localStorage.setItem("repcircle-daily", JSON.stringify(daily)), [daily]);

  useEffect(() => {
    const checkDay = () => {
      setDaily(current => current.date === getToday()
        ? current
        : { date: getToday(), workouts: 0, xp: 0, claimed: [] });
    };
    const timer = window.setInterval(checkDay, 60000);
    window.addEventListener("focus", checkDay);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", checkDay);
    };
  }, []);

  const rank = getRank(xp);
  const progress = Math.min(((xp - rank.start) / (rank.next - rank.start)) * 100, 100);
  const xpRemaining = Math.max(rank.next - xp, 0);
  const questProgress = Math.min(quest / 20 * 100, 100);

  function notify(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2600);
  }

  function goTo(target) {
    setScreen(target);
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startWorkout() {
    setCompleted([]);
    setWorkoutFinished(false);
    goTo("workout");
  }

  function finishWorkout() {
    if (completed.length !== EXERCISES.length || workoutFinished) return;
    setWorkoutFinished(true);
    setXp(value => value + 50);
    setCoins(value => value + 25);
    setQuest(value => Math.min(value + 1, 20));
    setDaily(value => ({
      ...value,
      date: getToday(),
      workouts: value.workouts + 1,
      xp: value.xp + 50,
    }));
    notify("Workout recorded. +50 XP and +25 coins.");
  }

  function challengeProgress(challenge) {
    return challenge.type === "xp" ? daily.xp : daily.workouts;
  }

  function claimChallenge(challenge) {
    if (daily.claimed.includes(challenge.id)) return;
    if (challengeProgress(challenge) < challenge.target) {
      notify("Complete the challenge to unlock its reward.");
      return;
    }
    setCoins(value => value + challenge.reward);
    setDaily(value => ({ ...value, claimed: [...value.claimed, challenge.id] }));
    notify(`Challenge completed. +${challenge.reward} coins.`);
  }

  function buyReward(reward) {
    if (ownedRewards.includes(reward.id)) {
      setActiveReward(reward.id);
      notify("Reward equipped.");
      return;
    }
    if (coins < reward.cost) {
      notify("Not enough coins. Complete more workouts.");
      return;
    }
    setCoins(value => value - reward.cost);
    setOwnedRewards(value => [...value, reward.id]);
    setActiveReward(reward.id);
    notify("Reward unlocked.");
  }

  const leaderboard = [
    { name: "You", xp, initials: "Y", isYou: true },
    ...FRIENDS,
  ].sort((a, b) => b.xp - a.xp);

  const yourRank = leaderboard.findIndex(person => person.isYou) + 1;

  async function sendAIMessage(prompt = "") {
    const message = (prompt || chatInput).trim();
    if (!message || chatLoading) return;

    const previous = chatMessages;
    setChatMessages(value => [...value, { role: "user", text: message }]);
    setChatInput("");
    setChatLoading(true);

    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          history: previous.map(item => ({ role: item.role, text: item.text })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "AI request failed");
      setChatMessages(value => [...value, { role: "model", text: data.reply }]);
    } catch (error) {
      setChatMessages(value => [...value, {
        role: "model",
        text: error.name === "TypeError"
          ? "I can't reach the RepCircle server. Please check that the backend is running."
          : `I couldn't get a response. ${error.message}`,
      }]);
    } finally {
      setChatLoading(false);
    }
  }

  function clearChat() {
    if (chatLoading) return;
    setChatMessages([{ role: "model", text: "Conversation cleared. What would you like to work on?" }]);
    setChatInput("");
  }

  function Header({ title, subtitle }) {
    return (
      <header className="mb-7">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#B7FF00]">REPCIRCLE / FITNESS</p>
        <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm leading-6 text-slate-400">{subtitle}</p>}
      </header>
    );
  }

  function SectionTitle({ title, subtitle }) {
    return (
      <div className="mb-4">
        <h2 className="text-base font-semibold text-white">{title}</h2>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
    );
  }

  function ProgressBar({ value }) {
    return (
      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
        <div className="h-full rounded-full bg-[#B7FF00] transition-all duration-500" style={{ width: `${Math.max(0, Math.min(value, 100))}%` }} />
      </div>
    );
  }

  function StatCard({ icon: Icon, label, value, detail }) {
    return (
      <div className="rounded-2xl border border-white/[0.07] bg-[#101713] p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">{label}</span>
          <Icon size={17} className="text-[#B7FF00]" />
        </div>
        <p className="text-2xl font-bold tracking-tight text-white">{value}</p>
        {detail && <p className="mt-1 text-[11px] text-slate-500">{detail}</p>}
      </div>
    );
  }

  function Navigation() {
    const items = [
      { id: "home", label: "Home", icon: Home },
      { id: "daily", label: "Daily", icon: CalendarDays },
      { id: "compete", label: "Compete", icon: Trophy },
      { id: "squad", label: "Squad", icon: Users },
      { id: "profile", label: "Profile", icon: User },
    ];
    return (
      <nav className="fixed bottom-4 left-4 right-4 z-30 mx-auto flex max-w-lg justify-around rounded-2xl border border-white/10 bg-[#0E1410]/90 px-2backdrop-blur-xl">
        {items.map(item => {
          const Icon = item.icon;
          const active = screen === item.id;
          return (
            <button key={item.id} onClick={() => goTo(item.id)}
              className={`flex flex-col items-center gap-1.5 px-3 text-[10px] font-medium transition ${active ? "text-[#B7FF00]" : "text-slate-500 hover:text-slate-300"}`}>
              <Icon size={19} strokeWidth={active ? 2.5 : 1.8} />
              {item.label}
            </button>
          );
        })}
      </nav>
    );
  }

  function HomeScreen() {
    const claimed = CHALLENGES.filter(item => daily.claimed.includes(item.id)).length;
    return (
      <>
        <div className="mb-7 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">WELCOME BACK</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">Good to see you.</h1>
            <p className="mt-1 text-sm text-slate-500">Make today's effort count.</p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-amber-400/20 bg-amber-400/[0.07] px-3 py-3">
            <Coins size={17} className="text-amber-300" />
            <span className="text-sm font-bold text-white">{coins}</span>
          </div>
        </div>

        <section className="relative mb-4 overflow-hidden rounded-3xl border border-[#B7FF00]/15 bg-gradient-to-br from-[#17251c] to-[#0d1410] p-5">
          <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-[#B7FF00]/[0.07] blur-3xl" />
          <div className="relative flex items-center gap-4">
            <div className="flex h-32 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#B7FF00]/15 bg-[#111b14]">
              <div className="relative flex h-full w-full flex-col items-center justify-center">
                <div className="h-10 w-10 rounded-full border border-[#CBFF4D]/30 bg-gradient-to-br from-slate-400 to-slate-700" />
                <div className="mt-1 h-16 w-20 rounded-t-[40%] bg-gradient-to-br from-[#9DE000]/80 to-[#24320A]" />
                <Activity className="absolute bottom-3 right-3 text-[#CBFF4D]" size={18} />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B7FF00]">YOUR FITNESS LEVEL</p>
              <h2 className="mt-2 text-xl font-bold text-white">{rank.name}</h2>
              <p className="mt-1 text-xs text-slate-400">RepCircle member</p>
              <p className="mt-3 text-xs leading-5 text-slate-300">Your commitment is building a stronger routine.</p>
              <button onClick={() => goTo("profile")} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#B7FF00]">
                View profile <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </section>

        <section className="mb-4 rounded-3xl border border-white/[0.07] bg-[#101713] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B7FF00]">FITNESS PROGRESS</p>
              <h2 className="mt-2 text-2xl font-bold text-white">{rank.name}</h2>
              <p className="mt-1 text-sm text-slate-400">{xp.toLocaleString()} / {rank.next.toLocaleString()} XP</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#B7FF00]/10 text-[#B7FF00]">
              <TrendingUp size={24} />
            </div>
          </div>
          <div className="mt-5"><ProgressBar value={progress} /></div>
          <p className="mt-2 text-xs text-slate-500">{xpRemaining.toLocaleString()} XP remaining to next level</p>
        </section>

        <div className="mb-6 grid grid-cols-2 gap-3">
          <StatCard icon={Flame} label="Current streak" value={`${streak} days`} detail="Consecutive activity" />
          <StatCard icon={Coins} label="Available balance" value={coins} detail="Reward coins" />
        </div>

        <SectionTitle title="Today's training" subtitle="A practical place to start." />
        <section className="mb-5 rounded-2xl border border-white/[0.07] bg-[#101713] p-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B7FF00]">BEGINNER Â· 10 MIN</span>
              <h2 className="mt-2 text-lg font-bold text-white">Full Body Starter</h2>
              <p className="mt-1 text-xs text-slate-400">Five movements. One complete session.</p>
            </div>
            <Dumbbell size={25} className="text-[#B7FF00]" />
          </div>
          <button onClick={startWorkout} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#B7FF00] py-3 text-sm font-bold text-[#07110b] hover:bg-[#CBFF4D]">
            Start workout <ChevronRight size={17} />
          </button>
        </section>

        <button onClick={() => goTo("daily")} className="mb-5 w-full rounded-2xl border border-[#B7FF00]/15 bg-[#101713] p-4 text-left">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-semibold text-white"><CalendarDays size={18} className="text-[#B7FF00]" /> Daily challenges</span>
            <ChevronRight size={17} className="text-slate-500" />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
            <span>{claimed} of {CHALLENGES.length} rewards claimed</span>
            <span className="text-[#B7FF00]">View challenges</span>
          </div>
          <div className="mt-2"><ProgressBar value={claimed / CHALLENGES.length * 100} /></div>
        </button>

        <button onClick={() => goTo("squad")} className="mb-4 w-full rounded-2xl border border-white/[0.07] bg-[#101713] p-4 text-left">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#B7FF00]">SQUAD OBJECTIVE</p>
              <h2 className="mt-1 font-semibold text-white">Move 20 times together</h2>
            </div>
            <Users size={21} className="text-[#B7FF00]" />
          </div>
          <div className="mt-4"><ProgressBar value={questProgress} /></div>
          <p className="mt-2 text-xs text-slate-500">{quest}/20 team sessions Â· {Math.round(questProgress)}%</p>
        </button>

        <button onClick={() => goTo("compete")} className="mb-3 flex w-full items-center justify-between rounded-2xl border border-white/[0.07] bg-[#101713] p-4 text-left">
          <span className="flex items-center gap-3"><Trophy size={19} className="text-amber-300" /><span className="text-sm font-semibold text-white">Weekly leaderboard</span></span>
          <ChevronRight size={17} className="text-slate-500" />
        </button>

        <button onClick={() => goTo("ai")} className="mb-4 flex w-full items-center justify-between rounded-2xl border border-[#B7FF00]/15 bg-[#101713] p-4 text-left">
          <span className="flex items-center gap-3"><MessageCircle size={19} className="text-[#B7FF00]" /><span><span className="block text-sm font-semibold text-white">RepCircle AI</span><span className="mt-1 block text-xs text-slate-500">Fitness guidance and training support</span></span></span>
          <ChevronRight size={17} className="text-slate-500" />
        </button>
      </>
    );
  }

  function DailyScreen() {
    const claimedCount = CHALLENGES.filter(item => daily.claimed.includes(item.id)).length;
    return (
      <>
        <Header title="Daily challenges" subtitle="Small, measurable goals to build consistency." />
        <section className="mb-5 rounded-2xl border border-[#B7FF00]/15 bg-gradient-to-br from-[#17251c] to-[#101713] p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B7FF00]">TODAY'S PROGRESS</p>
          <h2 className="mt-2 text-3xl font-bold text-white">{claimedCount}<span className="text-lg text-slate-500">/{CHALLENGES.length}</span></h2>
          <p className="mt-1 text-xs text-slate-400">Challenges claimed</p>
          <div className="mt-4"><ProgressBar value={claimedCount / CHALLENGES.length * 100} /></div>
        </section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-white">Your missions</h2>
          <span className="flex items-center gap-1 text-[11px] text-slate-500"><Clock size={13} /> Resets daily</span>
        </div>
        <div className="space-y-3">
          {CHALLENGES.map(challenge => {
            const Icon = challenge.icon;
            const value = challengeProgress(challenge);
            const done = value >= challenge.target;
            const claimed = daily.claimed.includes(challenge.id);
            return (
              <div key={challenge.id} className="rounded-2xl border border-white/[0.07] bg-[#101713] p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B7FF00]/10 text-[#B7FF00]"><Icon size={21} /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2">
                      <div><h3 className="font-semibold text-white">{challenge.title}</h3><p className="mt-1 text-xs text-slate-400">{challenge.description}</p></div>
                      <span className="whitespace-nowrap text-[11px] font-semibold text-amber-300">+{challenge.reward} coins</span>
                    </div>
                    <div className="mt-4 flex justify-between text-[11px] text-slate-400">
                      <span>{Math.min(value, challenge.target)} / {challenge.target} {challenge.type === "xp" ? "XP" : "workouts"}</span>
                      <span>{Math.round(Math.min(value / challenge.target, 1) * 100)}%</span>
                    </div>
                    <div className="mt-2"><ProgressBar value={value / challenge.target * 100} /></div>
                    <button onClick={() => claimChallenge(challenge)} disabled={!done || claimed}
                      className={`mt-4 w-full rounded-xl py-2.5 text-xs font-semibold ${claimed ? "bg-[#B7FF00]/10 text-[#CBFF4D]" : done ? "bg-[#B7FF00] text-[#07110b]" : "border border-white/[0.07] bg-[#171f1a] text-slate-500"}`}>
                      {claimed ? "Reward claimed" : done ? "Claim reward" : "In progress"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-5 rounded-2xl border border-white/[0.07] bg-[#101713] p-4">
          <h3 className="text-sm font-semibold text-white">Your activity today</h3>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div><p className="text-2xl font-bold text-white">{daily.workouts}</p><p className="text-xs text-slate-500">Workouts completed</p></div>
            <div><p className="text-2xl font-bold text-white">{daily.xp}</p><p className="text-xs text-slate-500">XP earned today</p></div>
          </div>
        </div>
      </>
    );
  }

  function WorkoutScreen() {
    return (
      <>
        <button onClick={() => goTo("home")} className="mb-5 flex items-center gap-2 text-sm text-slate-400"><ArrowLeft size={17} /> Back to dashboard</button>
        <Header title="Full Body Starter" subtitle="Beginner training session Â· Approximately 10 minutes" />
        <div className="mb-5 rounded-2xl border border-white/[0.07] bg-[#101713] p-4">
          <div className="flex justify-between text-sm"><span className="font-semibold text-white">Session progress</span><span className="text-[#B7FF00]">{completed.length}/{EXERCISES.length}</span></div>
          <div className="mt-3"><ProgressBar value={completed.length / EXERCISES.length * 100} /></div>
          <p className="mt-3 text-xs text-slate-400">Mark each movement as complete when you finish it.</p>
        </div>
        <div className="space-y-3">
          {EXERCISES.map((exercise, index) => {
            const done = completed.includes(index);
            return (
              <button key={exercise.name} disabled={workoutFinished}
                onClick={() => setCompleted(value => done ? value.filter(item => item !== index) : [...value, index])}
                className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left ${done ? "border-[#B7FF00]/30 bg-[#B7FF00]/[0.07]" : "border-white/[0.07] bg-[#101713]"}`}>
                <div className="flex items-center gap-4"><span className="text-xs font-semibold text-slate-500">0{index + 1}</span><div><p className="font-semibold text-white">{exercise.name}</p><p className="mt-1 text-xs text-slate-500">{exercise.detail}</p></div></div>
                <span className={`flex h-7 w-7 items-center justify-center rounded-full ${done ? "bg-[#B7FF00] text-[#07110b]" : "border border-white/15 text-slate-500"}`}>{done ? <Check size={16} /> : <Plus size={16} />}</span>
              </button>
            );
          })}
        </div>
        {workoutFinished ? (
          <div className="mt-5 rounded-2xl border border-[#B7FF00]/20 bg-[#B7FF00]/[0.07] p-5 text-center">
            <Check size={28} className="mx-auto text-[#B7FF00]" />
            <h2 className="mt-3 text-xl font-bold text-white">Session completed</h2>
            <p className="mt-2 text-sm text-slate-400">50 XP and 25 coins have been added.</p>
            <button onClick={() => goTo("daily")} className="mt-5 w-full rounded-xl bg-[#B7FF00] py-3 text-sm font-bold text-[#07110b]">View daily challenges</button>
          </div>
        ) : (
          <button disabled={completed.length !== EXERCISES.length} onClick={finishWorkout}
            className="mt-5 w-full rounded-xl bg-[#B7FF00] py-4 text-sm font-bold text-[#07110b] disabled:cursor-not-allowed disabled:opacity-30">
            Complete session Â· Earn 50 XP
          </button>
        )}
        <p className="mt-4 text-center text-[11px] leading-5 text-slate-600">Use controlled movements and stop if you experience pain, dizziness or unusual discomfort.</p>
      </>
    );
  }

  function CompeteScreen() {
    return (
      <>
        <Header title="Leaderboard" subtitle="Track progress and compare performance with your community." />
        <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl border border-white/[0.06] bg-[#101713] p-1">
          {["leaderboard", "friends"].map(tab => (
            <button key={tab} onClick={() => setCompeteTab(tab)}
              className={`rounded-lg py-2.5 text-xs font-semibold capitalize ${competeTab === tab ? "bg-[#B7FF00] text-[#07110b]" : "text-slate-400"}`}>{tab}</button>
          ))}
        </div>
        {competeTab === "leaderboard" ? (
          <>
            <div className="mb-4 rounded-2xl border border-[#B7FF00]/15 bg-[#101713] p-5">
              <p className="text-xs text-slate-400">Your current position</p>
              <h2 className="mt-1 text-4xl font-bold text-white">#{yourRank}</h2>
              <p className="mt-1 text-xs text-[#B7FF00]">Keep building your progress.</p>
            </div>
            <div className="space-y-3">
              {leaderboard.map((person, index) => (
                <div key={person.name} className={`flex items-center justify-between rounded-2xl border p-4 ${person.isYou ? "border-[#B7FF00]/25 bg-[#B7FF00]/[0.06]" : "border-white/[0.07] bg-[#101713]"}`}>
                  <div className="flex items-center gap-3">
                    <span className="w-6 text-xs font-semibold text-slate-500">#{index + 1}</span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1d2b22] text-sm font-bold text-[#B7FF00]">{person.initials}</div>
                    <div><p className="text-sm font-semibold text-white">{person.name}{person.isYou ? " (You)" : ""}</p><p className="mt-1 text-xs text-slate-500">{getRank(person.xp).name}</p></div>
                  </div>
                  <p className="text-sm font-semibold text-[#B7FF00]">{person.xp.toLocaleString()} XP</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[11px] text-slate-600">Sample leaderboard data. Live shared rankings require user accounts and a connected backend.</p>
          </>
        ) : (
          <div className="space-y-3">
            {FRIENDS.map(friend => (
              <div key={friend.name} className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-[#101713] p-4">
                <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1d2b22] text-sm font-bold text-[#B7FF00]">{friend.initials}</div><div><p className="text-sm font-semibold text-white">{friend.name}</p><p className="mt-1 text-xs text-slate-500">{getRank(friend.xp).name}</p></div></div>
                <button onClick={() => notify(`Challenge invitation to ${friend.name} is a prototype feature.`)} className="rounded-lg border border-[#B7FF00]/25 px-3 py-2 text-xs font-semibold text-[#B7FF00]">Challenge</button>
              </div>
            ))}
            <p className="text-[11px] text-slate-600">These are sample community profiles.</p>
          </div>
        )}
      </>
    );
  }

  function SquadScreen() {
    const members = [
      { name: "Aarav", role: "Captain", sessions: 5, initials: "A" },
      { name: "Priya", role: "Consistency", sessions: 4, initials: "P" },
      { name: "Rahul", role: "Team member", sessions: 3, initials: "R" },
      { name: "You", role: "Squad member", sessions: 0, initials: "Y" },
    ];
    return (
      <>
        <Header title="Squad" subtitle="Shared goals create accountability." />
        <section className="mb-6 rounded-2xl border border-[#B7FF00]/15 bg-[#101713] p-5">
          <div className="flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B7FF00]">WEEKLY TEAM OBJECTIVE</span><Users size={20} className="text-[#B7FF00]" /></div>
          <h2 className="mt-3 text-xl font-bold text-white">20 sessions together</h2>
          <p className="mt-2 text-sm text-slate-400">Every completed activity contributes to the team target.</p>
          <div className="mt-5 flex items-end justify-between"><p className="text-3xl font-bold text-white">{quest}<span className="text-base text-slate-500"> / 20</span></p><p className="text-xs text-[#B7FF00]">{Math.round(questProgress)}% complete</p></div>
          <div className="mt-3"><ProgressBar value={questProgress} /></div>
        </section>
        <SectionTitle title="Team members" subtitle="Prototype squad roster." />
        <div className="space-y-3">
          {members.map(member => (
            <div key={member.name} className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-[#101713] p-4">
              <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1d2b22] text-sm font-bold text-[#B7FF00]">{member.initials}</div><div><p className="text-sm font-semibold text-white">{member.name}</p><p className="mt-1 text-xs text-slate-500">{member.role}</p></div></div>
              <p className="text-xs font-semibold text-slate-400">{member.sessions} sessions</p>
            </div>
          ))}
        </div>
        <button onClick={() => setQuest(value => Math.min(value + 1, 20))} disabled={quest >= 20} className="mt-5 w-full rounded-xl border border-[#B7FF00]/25 bg-[#B7FF00]/[0.07] py-3 text-sm font-semibold text-[#B7FF00] disabled:opacity-40">
          <Plus size={16} className="mr-1 inline" /> Add demo team activity
        </button>
        <p className="mt-3 text-center text-[11px] text-slate-600">Prototype activity. Shared team activity requires a backend.</p>
      </>
    );
  }

  function RewardsScreen() {
    return (
      <>
        <Header title="Reward store" subtitle="Use earned coins to customise your profile." />
        <div className="mb-6 flex items-center justify-between rounded-2xl border border-amber-400/15 bg-[#17160f] p-5">
          <div><p className="text-xs text-slate-400">Available balance</p><p className="mt-1 text-3xl font-bold text-white">{coins.toLocaleString()} <span className="text-sm font-medium text-amber-300">coins</span></p></div>
          <Coins size={27} className="text-amber-300" />
        </div>
        <SectionTitle title="Available items" subtitle={`${ownedRewards.length} items unlocked`} />
        <div className="grid grid-cols-2 gap-3">
          {REWARDS.map(reward => {
            const owned = ownedRewards.includes(reward.id);
            const equipped = activeReward === reward.id;
            const affordable = coins >= reward.cost;
            return (
              <div key={reward.id} className="flex flex-col rounded-2xl border border-white/[0.07] bg-[#101713] p-4">
                <div className="mb-3 flex h-14 items-center justify-center rounded-xl bg-[#1b2820] text-3xl text-[#CBFF4D]">{reward.icon}</div>
                <p className="text-sm font-semibold text-white">{reward.name}</p>
                <p className="mt-3 text-xs font-semibold text-amber-300"><Coins size={13} className="mr-1 inline" />{reward.cost} coins</p>
                <button onClick={() => buyReward(reward)} disabled={equipped}
                  className={`mt-3 rounded-lg py-2.5 text-[11px] font-semibold ${equipped ? "bg-[#B7FF00]/10 text-[#CBFF4D]" : owned ? "bg-slate-800 text-white" : affordable ? "bg-[#B7FF00] text-[#07110b]" : "bg-slate-800 text-slate-500"}`}>
                  {equipped ? "Equipped" : owned ? "Equip item" : affordable ? "Unlock item" : "Insufficient coins"}
                </button>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-[11px] text-slate-600">All items are virtual cosmetic rewards and have no cash value.</p>
      </>
    );
  }

  function ProfileScreen() {
    const achievements = [
      { name: "First Session", detail: "Start your fitness journey", icon: Award, unlocked: true },
      { name: "Consistency", detail: "Build a workout streak", icon: Flame, unlocked: streak >= 3 },
      { name: "Team Contributor", detail: "Contribute to a squad objective", icon: Users, unlocked: quest > 12 },
      { name: "Advanced", detail: "Reach Advanced level", icon: Shield, unlocked: xp >= 1000 },
      { name: "Daily Discipline", detail: "Claim all daily challenges", icon: CalendarDays, unlocked: CHALLENGES.every(item => daily.claimed.includes(item.id)) },
      { name: "Elite", detail: "Reach 2000 XP", icon: Trophy, unlocked: xp >= 2000 },
    ];
    return (
      <>
        <Header title="Your profile" subtitle="A record of your training progress." />
        <div className="mb-5 rounded-2xl border border-[#B7FF00]/15 bg-[#101713] p-5">
          <div className="mx-auto flex h-24 w-24 flex-col items-center justify-center rounded-full border border-[#B7FF00]/30 bg-[#1b2920]">
            <div className="h-7 w-7 rounded-full bg-gradient-to-br from-slate-300 to-slate-600" />
            <div className="mt-1 h-9 w-12 rounded-t-2xl bg-[#85C900]" />
          </div>
          <div className="mt-4 text-center"><h2 className="text-xl font-bold text-white">Fitness Explorer</h2><p className="mt-1 text-xs text-[#B7FF00]">{rank.name}</p></div>
          <div className="mt-5 grid grid-cols-3 divide-x divide-white/[0.07]">
            <div className="text-center"><p className="text-xl font-bold text-white">{xp.toLocaleString()}</p><p className="mt-1 text-[10px] text-slate-500">XP</p></div>
            <div className="text-center"><p className="text-xl font-bold text-white">{coins}</p><p className="mt-1 text-[10px] text-slate-500">Coins</p></div>
            <div className="text-center"><p className="text-xl font-bold text-white">#{yourRank}</p><p className="mt-1 text-[10px] text-slate-500">Rank</p></div>
          </div>
        </div>
        <SectionTitle title="Achievements" subtitle="Milestones from your fitness journey." />
        <div className="space-y-3">
          {achievements.map(item => {
            const Icon = item.icon;
            return (
              <div key={item.name} className={`flex items-center gap-3 rounded-2xl border p-4 ${item.unlocked ? "border-[#B7FF00]/15 bg-[#101713]" : "border-white/[0.05] bg-[#0c120e] opacity-55"}`}>
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.unlocked ? "bg-[#B7FF00]/10 text-[#B7FF00]" : "bg-slate-800 text-slate-500"}`}>{item.unlocked ? <Icon size={19} /> : <Lock size={17} />}</div>
                <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-white">{item.name}</p><p className="mt-1 text-xs text-slate-500">{item.detail}</p></div>
                {item.unlocked && <Check size={17} className="text-[#B7FF00]" />}
              </div>
            );
          })}
        </div>
        <div className="mt-5 rounded-2xl border border-white/[0.07] bg-[#101713] p-4">
          <h3 className="text-sm font-semibold text-white">Your progress matters</h3>
          <p className="mt-2 text-xs leading-5 text-slate-400">Build sustainable habits, focus on good technique and measure progress over time. Consistency is more valuable than perfection.</p>
        </div>
      </>
    );
  }

  function AIScreen() {
    const prompts = [
      { label: "10-minute workout", prompt: "Create a simple 10-minute beginner home workout with no equipment." },
      { label: "Exercise technique", prompt: "Explain how to perform three beginner-friendly exercises with correct form." },
      { label: "Build consistency", prompt: "Give me practical tips to stay consistent with exercise as a beginner." },
      { label: "Recovery", prompt: "How should a beginner rest and recover after a workout?" },
    ];
    return (
      <>
        <button onClick={() => goTo("home")} className="mb-5 flex items-center gap-2 text-sm text-slate-400"><ArrowLeft size={17} /> Back to dashboard</button>
        <Header title="AI fitness companion" subtitle="Training guidance, exercise technique and recovery support." />
        <div className="mb-4 flex items-center gap-3 rounded-2xl border border-[#B7FF00]/15 bg-[#101713] p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B7FF00]/10 text-[#B7FF00]"><Bot size={23} /></div>
          <div><p className="text-sm font-semibold text-white">RepCircle AI</p><p className="mt-1 text-[11px] text-[#B7FF00]">Fitness assistant</p></div>
          <button onClick={clearChat} disabled={chatLoading} className="ml-auto rounded-lg border border-white/[0.08] p-2 text-slate-400"><Trash2 size={16} /></button>
        </div>
        <p className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-500"><Sparkles size={13} className="text-[#B7FF00]" /> Suggested prompts</p>
        <div className="mb-4 flex flex-wrap gap-2">
          {prompts.map(item => <button key={item.label} disabled={chatLoading} onClick={() => sendAIMessage(item.prompt)} className="rounded-full border border-white/[0.08] bg-[#101713] px-3 py-2 text-[11px] font-medium text-slate-300 hover:border-[#B7FF00]/30 disabled:opacity-40">{item.label}</button>)}
        </div>
        <div aria-live="polite" className="mb-4 flex min-h-[350px] max-h-[52vh] flex-col gap-3 overflow-y-auto rounded-2xl border border-white/[0.07] bg-[#0d130f] p-4">
          {chatMessages.map((message, index) => (
            <div key={index} className={`max-w-[90%] whitespace-pre-wrap rounded-2xl p-3 text-sm leading-6 ${message.role === "user" ? "ml-auto rounded-br-sm bg-[#B7FF00] text-[#07110b]" : "mr-auto rounded-bl-sm border border-white/[0.06] bg-[#19221c] text-slate-200"}`}>{message.text}</div>
          ))}
          {chatLoading && <div role="status" className="mr-auto rounded-2xl bg-[#19221c] px-4 py-3 text-xs text-[#CBFF4D]">RepCircle AI is responding...</div>}
        </div>
        <form onSubmit={event => { event.preventDefault(); sendAIMessage(); }} className="flex gap-2">
          <input value={chatInput} onChange={event => setChatInput(event.target.value)} placeholder="Ask about training or recovery..." maxLength={2000} aria-label="Message RepCircle AI" className="min-w-0 flex-1 rounded-xl border border-white/[0.08] bg-[#101713] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#B7FF00]/50" />
          <button type="submit" disabled={chatLoading || !chatInput.trim()} aria-label="Send message" className="rounded-xl bg-[#B7FF00] px-4 text-[#07110b] disabled:opacity-40"><Send size={18} /></button>
        </form>
        <p className="mt-3 text-center text-[11px] leading-5 text-slate-600">AI-generated guidance is general information, not medical advice. Stop exercising if you experience pain, dizziness or chest pain.</p>
      </>
    );
  }

  const renderScreen = () => {
    switch (screen) {
      case "daily": return <DailyScreen />;
      case "workout": return <WorkoutScreen />;
      case "compete": return <CompeteScreen />;
      case "squad": return <SquadScreen />;
      case "rewards": return <RewardsScreen />;
      case "profile": return <ProfileScreen />;
      case "ai": return <AIScreen />;
      default: return <HomeScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-[#080d0a] text-slate-100 selection:bg-[#B7FF00]/30">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,.055),transparent_48%)]" />
      <main className="relative mx-auto min-h-screen max-w-lg px-5 pb-28 pt-7">
        {renderScreen()}
      </main>
      {screen !== "workout" && screen !== "ai" && <Navigation />}
      {notice && (
        <div role="status" className="fixed bottom-24 left-1/2 z-50 w-[90%] max-w-sm -translate-x-1/2 rounded-xl border border-[#B7FF00]/20 bg-[#142019] px-4 py-3 text-center text-xs font-semibold text-[#CBFF4D] shadow-2xl">
          {notice}
        </div>
      )}
    </div>
  );
}

export default App;

