import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';

interface WelcomeScreenProps {
  onComplete: (name: string) => void;
}

export function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onComplete(name.trim());
    }
  };

  return (
    <div className="min-h-screen bg-background islamic-pattern flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="inline-block mb-6"
          >
            <div className="w-24 h-24 mx-auto rounded-full gradient-primary flex items-center justify-center emerald-glow">
              <span className="text-4xl">☪</span>
            </div>
          </motion.div>

          <motion.h1
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-3xl font-bold font-rubik text-foreground mb-2"
          >
            بِسْمِ اللهِ
          </motion.h1>
          
          <motion.p
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="text-muted-foreground font-rubik"
          >
            In the name of Allah
          </motion.p>
        </div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="bg-card rounded-2xl p-8 shadow-lg border border-border"
        >
          <h2 className="text-xl font-semibold text-center mb-6 text-foreground">
            Welcome to Quran & Azkar
          </h2>
          
          <p className="text-muted-foreground text-center mb-6">
            Please enter your name to personalize your experience
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-center text-lg h-12 bg-background border-border focus:border-primary focus:ring-primary"
              autoFocus
            />
            
            <Button
              type="submit"
              disabled={!name.trim()}
              className="w-full h-12 text-lg gradient-primary text-primary-foreground hover:opacity-90 transition-opacity"
            >
              Continue
            </Button>
          </form>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="text-center mt-8 space-y-2"
        >
          <p className="text-muted-foreground text-sm">
            Your Quran companion for daily remembrance
          </p>
          
          <div className="pt-4 border-t border-border/50 mt-4">
            <p className="text-xs text-muted-foreground/70">
              Developed & Maintained by
            </p>
            <p className="text-sm font-medium text-primary mt-1">
              Musa Mubarak Abdulaziz
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
