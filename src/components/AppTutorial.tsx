import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Book, Sun, Moon, Clock, Compass, Bookmark, Bell, ChevronRight, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { requestNotificationPermission } from '@/services/notificationService';

interface TutorialStep {
  icon: React.ElementType;
  title: string;
  description: string;
  gradient: string;
}

const tutorialSteps: TutorialStep[] = [
  {
    icon: Book,
    title: 'Read Holy Quran',
    description: 'Access all 114 surahs with Arabic text, translations, and audio recitation. Track your progress and continue from where you left off.',
    gradient: 'from-emerald-500 to-emerald-700',
  },
  {
    icon: Sun,
    title: 'Morning & Evening Azkar',
    description: 'Complete your daily remembrance with guided dhikr. Counters reset automatically at the appropriate times.',
    gradient: 'from-amber-500 to-orange-600',
  },
  {
    icon: Clock,
    title: 'Prayer Times',
    description: 'Get accurate prayer times based on your location. Never miss a salah with timely reminders.',
    gradient: 'from-violet-500 to-purple-700',
  },
  {
    icon: Compass,
    title: 'Find Qibla',
    description: 'Use your device compass to find the direction of the Kaaba from anywhere in the world.',
    gradient: 'from-teal-500 to-cyan-700',
  },
  {
    icon: Bookmark,
    title: 'Track Your Progress',
    description: 'Build daily reading streaks, bookmark your favorite verses, and monitor your spiritual journey.',
    gradient: 'from-primary to-emerald-light',
  },
  {
    icon: Bell,
    title: 'Enable Notifications',
    description: 'Get reminded for Quran reading and azkar times. Stay consistent in your worship.',
    gradient: 'from-rose-500 to-pink-600',
  },
];

interface AppTutorialProps {
  onComplete: () => void;
}

export function AppTutorial({ onComplete }: AppTutorialProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [notificationEnabled, setNotificationEnabled] = useState(false);

  const isLastStep = currentStep === tutorialSteps.length - 1;
  const step = tutorialSteps[currentStep];

  const handleNext = async () => {
    // If on notification step, request permission
    if (isLastStep && !notificationEnabled) {
      const granted = await requestNotificationPermission();
      setNotificationEnabled(granted);
    }

    if (isLastStep) {
      onComplete();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-background flex flex-col"
    >
      {/* Skip button */}
      <div className="absolute top-4 right-4 z-10">
        <Button variant="ghost" size="sm" onClick={handleSkip} className="text-muted-foreground">
          Skip
          <X className="w-4 h-4 ml-1" />
        </Button>
      </div>

      {/* Progress dots */}
      <div className="flex justify-center gap-2 pt-16 pb-8">
        {tutorialSteps.map((_, index) => (
          <motion.div
            key={index}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === currentStep
                ? 'w-8 bg-primary'
                : index < currentStep
                ? 'w-2 bg-primary/50'
                : 'w-2 bg-muted'
            }`}
          />
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            className="text-center max-w-sm"
          >
            {/* Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className={`w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br ${step.gradient} flex items-center justify-center mb-8 shadow-2xl`}
            >
              <step.icon className="w-12 h-12 text-primary-foreground" />
            </motion.div>

            {/* Title */}
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-2xl font-bold text-foreground mb-4"
            >
              {step.title}
            </motion.h2>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-muted-foreground leading-relaxed"
            >
              {step.description}
            </motion.p>

            {/* Notification status */}
            {isLastStep && notificationEnabled && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center justify-center gap-2 mt-4 text-primary"
              >
                <Check className="w-5 h-5" />
                <span className="font-medium">Notifications enabled!</span>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom actions */}
      <div className="p-8 space-y-4">
        <Button
          onClick={handleNext}
          className="w-full py-6 text-lg gradient-primary text-primary-foreground"
        >
          {isLastStep ? (
            notificationEnabled ? (
              <>
                Get Started
                <Check className="w-5 h-5 ml-2" />
              </>
            ) : (
              <>
                Enable Notifications
                <Bell className="w-5 h-5 ml-2" />
              </>
            )
          ) : (
            <>
              Next
              <ChevronRight className="w-5 h-5 ml-2" />
            </>
          )}
        </Button>

        {isLastStep && !notificationEnabled && (
          <Button
            variant="ghost"
            onClick={onComplete}
            className="w-full text-muted-foreground"
          >
            Maybe later
          </Button>
        )}
      </div>
    </motion.div>
  );
}
