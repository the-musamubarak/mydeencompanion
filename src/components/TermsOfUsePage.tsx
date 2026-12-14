import { motion } from 'framer-motion';
import { ArrowLeft, FileText, BookOpen, Users, AlertCircle, Scale } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function TermsOfUsePage() {
  const sections = [
    {
      icon: BookOpen,
      title: "Content Sources",
      content: "The Quran text, translations, and audio recitations in this app are sourced from authentic and verified Islamic sources. We strive to ensure accuracy, but encourage users to verify with scholars if in doubt."
    },
    {
      icon: Users,
      title: "Intended Use",
      content: "This app is intended for personal Islamic education and worship. Please treat the content with the respect and reverence it deserves, as befitting the words of Allah."
    },
    {
      icon: Scale,
      title: "Free of Charge",
      content: "This app is provided completely free of charge as a form of sadaqah jariyah (ongoing charity). You may use, share, and benefit from it without any cost."
    },
    {
      icon: AlertCircle,
      title: "Disclaimer",
      content: "While we strive for accuracy, this app is provided \"as is\" without warranties. For religious rulings and detailed interpretations, please consult qualified Islamic scholars."
    }
  ];

  return (
    <div className="min-h-screen page-backdrop pb-28">
      {/* Header */}
      <div className="p-4 pt-8 border-b border-border">
        <div className="flex items-center gap-3">
          <Link to="/settings">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Terms of Use</h1>
            <p className="text-muted-foreground">Guidelines for using this app</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Icon */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex justify-center"
        >
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
            <FileText className="w-10 h-10 text-primary" />
          </div>
        </motion.div>

        {/* Introduction */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center"
        >
          <p className="text-foreground leading-relaxed">
            By using this app, you agree to these simple terms designed to ensure respectful and beneficial use.
          </p>
        </motion.div>

        {/* Sections */}
        <div className="space-y-4">
          {sections.map((section, index) => (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + index * 0.05 }}
              className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <section.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground">{section.title}</h3>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed pl-13">
                {section.content}
              </p>
            </motion.div>
          ))}
        </div>

        {/* User Responsibilities */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="p-4 rounded-2xl bg-card border border-border/70 shadow-card"
        >
          <h3 className="font-semibold text-foreground mb-3">Your Responsibilities</h3>
          <ul className="space-y-2 text-muted-foreground text-sm">
            <li className="flex items-start gap-2">
              <span className="text-primary mt-1">•</span>
              <span>Use the app with proper wudu when reading Quran if possible</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-1">•</span>
              <span>Report any errors or corrections to help improve the app</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-1">•</span>
              <span>Share the app with others to spread benefit</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-1">•</span>
              <span>Make dua for the developers and all users</span>
            </li>
          </ul>
        </motion.div>

        {/* Closing */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="text-center space-y-2"
        >
          <p className="font-amiri text-xl text-primary">
            جزاكم الله خيراً
          </p>
          <p className="text-muted-foreground text-sm">
            May Allah reward you with goodness
          </p>
        </motion.div>

        {/* Last Updated */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center"
        >
          <p className="text-muted-foreground text-sm">
            Last updated: December 2025
          </p>
        </motion.div>
      </div>
    </div>
  );
}
