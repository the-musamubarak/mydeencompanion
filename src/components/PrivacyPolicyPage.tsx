import { motion } from 'framer-motion';
import { ArrowLeft, Shield, Database, Lock, Eye, Bell, MapPin, Wifi } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function PrivacyPolicyPage() {
  const sections = [
    {
      icon: Database,
      title: "Data Storage",
      content: "All your data, including bookmarks, reading progress, settings, and favorites, is stored locally on your device. We have no servers and do not keep a copy of your data."
    },
    {
      icon: MapPin,
      title: "Location",
      content: "If you allow location, it is used to work out prayer times and the Qibla direction on your device. To show the name of your city, your approximate location (rounded to about 1 km) is sent over a secure connection to BigDataCloud, a place-name service. Your name and reading activity are never sent with it. You can turn location off at any time in your phone's settings."
    },
    {
      icon: Wifi,
      title: "Audio Streaming",
      content: "Quran recitations are streamed or downloaded from everyayah.com when you play or save them. The sound of a single word is streamed from Quran.com's audio service (audio.qurancdn.com) when you tap to hear it. Like any website, they can see your internet address and which recording was requested."
    },
    {
      icon: Lock,
      title: "No Account Required",
      content: "This app does not require you to create an account or provide any personal information. You can use all features without registration."
    },
    {
      icon: Eye,
      title: "No Tracking",
      content: "We do not use analytics, tracking cookies, or any form of user monitoring. Your reading habits and app usage remain completely private."
    },
    {
      icon: Bell,
      title: "Notifications",
      content: "If you enable notifications for prayer times or azkar reminders, these are handled locally on your device. No notification data is sent to external servers."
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
            <h1 className="text-2xl font-bold text-foreground">Privacy Policy</h1>
            <p className="text-muted-foreground">Your privacy matters to us</p>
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
            <Shield className="w-10 h-10 text-primary" />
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
            We respect your privacy and are committed to protecting it. This privacy policy explains how we handle your data.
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

        {/* Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="p-4 rounded-xl bg-primary/5 border border-primary/20"
        >
          <p className="text-foreground text-center font-medium">
            In summary: Your name, bookmarks and reading history stay on your device. Only your approximate location is sent, to find your city’s name.
          </p>
        </motion.div>

        {/* Last Updated */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="text-center"
        >
          <p className="text-muted-foreground text-sm">
            Last updated: December 2026
          </p>
        </motion.div>
      </div>
    </div>
  );
}
