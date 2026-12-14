import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Flame, Star, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface StreakCelebrationProps {
  streak: number;
  onClose: () => void;
}

const MILESTONES = [7, 14, 21, 30, 40, 50, 60, 90, 100, 150, 200, 300, 365];

export function StreakCelebration({ streak, onClose }: StreakCelebrationProps) {
  const [particles, setParticles] = useState<{ id: number; x: number; delay: number }[]>([]);

  useEffect(() => {
    // Generate celebration particles
    const newParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 0.5,
    }));
    setParticles(newParticles);
  }, []);

  const getMilestoneMessage = () => {
    if (streak >= 365) return "One Year of Dedication!";
    if (streak >= 100) return "100 Days Strong!";
    if (streak >= 40) return "40 Days of Consistency!";
    if (streak >= 30) return "One Month Milestone!";
    if (streak >= 21) return "21 Day Habit Formed!";
    if (streak >= 14) return "Two Weeks Strong!";
    if (streak >= 7) return "One Week Complete!";
    return `${streak} Day Streak!`;
  };

  const getEncouragement = () => {
    if (streak >= 100) return "You are truly devoted. May Allah bless your consistency.";
    if (streak >= 30) return "A full month! Your dedication is inspiring.";
    if (streak >= 7) return "Keep going! The Prophet (peace be upon him) loved consistent deeds.";
    return "Every day of reading brings you closer to Allah.";
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      >
        {/* Confetti particles */}
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            initial={{ y: -20, x: `${particle.x}vw`, opacity: 1 }}
            animate={{ y: '100vh', opacity: 0 }}
            transition={{ duration: 2.5, delay: particle.delay, ease: 'easeIn' }}
            className="absolute top-0 w-3 h-3 rounded-full"
            style={{
              background: ['#B08D57', '#8FA893', '#5C7860', '#E5CF9F', '#DCC8A0'][particle.id % 5],
            }}
          />
        ))}

        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          transition={{ type: 'spring', damping: 15 }}
          className="relative bg-card border-2 border-gold/50 rounded-3xl p-8 mx-4 max-w-sm text-center shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2"
            onClick={onClose}
          >
            <X className="w-5 h-5" />
          </Button>

          {/* Trophy animation */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="mx-auto mb-4 w-24 h-24 rounded-full bg-gradient-to-br from-[hsl(var(--gold-light))] to-[hsl(var(--gold))] flex items-center justify-center shadow-lg"
          >
            <Trophy className="w-12 h-12 text-white" />
          </motion.div>

          {/* Streak count */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <Flame className="w-6 h-6 text-[hsl(var(--gold))]" />
              <span className="text-5xl font-bold text-foreground">{streak}</span>
              <Flame className="w-6 h-6 text-[hsl(var(--gold))]" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">
              {getMilestoneMessage()}
            </h2>
          </motion.div>

          {/* Encouragement */}
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-muted-foreground mb-4"
          >
            {getEncouragement()}
          </motion.p>

          {/* Stars decoration */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5 }}
            className="flex justify-center gap-1 mb-6"
          >
            {[...Array(Math.min(5, Math.floor(streak / 7) + 1))].map((_, i) => (
              <Star
                key={i}
                className="w-5 h-5 text-gold fill-gold"
              />
            ))}
          </motion.div>

          {/* Hadith about consistency */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="p-4 rounded-xl bg-muted"
          >
            <p className="text-sm text-muted-foreground italic">
              "The most beloved deeds to Allah are those done consistently, even if they are small."
            </p>
            <p className="text-xs text-primary mt-2">— Sahih Bukhari</p>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <Button
              onClick={onClose}
              className="mt-6 gradient-primary text-primary-foreground"
            >
              Keep Going!
            </Button>
          </motion.div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// Hook to check if celebration should be shown
export function useStreakCelebration(streak: number, lastReadDate: string | null) {
  const [showCelebration, setShowCelebration] = useState(false);
  const [lastCelebratedStreak, setLastCelebratedStreak] = useState<number | null>(null);

  useEffect(() => {
    // Check if we've already shown celebration for this streak
    const storedCelebrated = localStorage.getItem('lastCelebratedStreak');
    const celebrated = storedCelebrated ? parseInt(storedCelebrated) : 0;
    
    // Check if today's read triggered a milestone
    const today = new Date().toISOString().split('T')[0];
    if (lastReadDate === today && streak > celebrated) {
      // Check if it's a milestone
      const isMilestone = MILESTONES.includes(streak) || streak === 1;
      
      if (isMilestone) {
        setShowCelebration(true);
        setLastCelebratedStreak(streak);
        localStorage.setItem('lastCelebratedStreak', streak.toString());
      }
    }
  }, [streak, lastReadDate]);

  const closeCelebration = () => {
    setShowCelebration(false);
  };

  return { showCelebration, closeCelebration, streak };
}
