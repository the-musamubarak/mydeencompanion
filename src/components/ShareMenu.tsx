import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Share2, 
  Copy, 
  X,
  MessageCircle,
  Twitter,
  Facebook,
  Send
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface ShareMenuProps {
  isOpen: boolean;
  onClose: () => void;
  content: {
    text: string;
    title: string;
  };
}

export function ShareMenu({ isOpen, onClose, content }: ShareMenuProps) {
  const encodedText = encodeURIComponent(content.text);
  const encodedTitle = encodeURIComponent(content.title);

  const shareOptions = [
    {
      name: 'WhatsApp',
      icon: MessageCircle,
      color: 'bg-green-500',
      url: `https://wa.me/?text=${encodedText}`,
    },
    {
      name: 'Twitter',
      icon: Twitter,
      color: 'bg-black dark:bg-white dark:text-black',
      url: `https://twitter.com/intent/tweet?text=${encodedText}`,
    },
    {
      name: 'Facebook',
      icon: Facebook,
      color: 'bg-blue-600',
      url: `https://www.facebook.com/sharer/sharer.php?quote=${encodedText}`,
    },
    {
      name: 'Telegram',
      icon: Send,
      color: 'bg-sky-500',
      url: `https://t.me/share/url?text=${encodedText}`,
    },
  ];

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(content.text);
      toast({
        title: "Copied!",
        description: "Text copied to clipboard"
      });
      onClose();
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Please try again",
        variant: "destructive"
      });
    }
  };

  const handleShare = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
    onClose();
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: content.title,
          text: content.text
        });
        onClose();
      } catch (err) {
        // User cancelled
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-[60]"
            onClick={onClose}
          />
          
          {/* Share Menu */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-[60] bg-card rounded-t-3xl border-t border-border p-6 pb-10"
          >
            {/* Handle */}
            <div className="w-12 h-1 bg-muted-foreground/30 rounded-full mx-auto mb-4" />
            
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-foreground">Share</h3>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Preview */}
            <div className="bg-muted/50 rounded-xl p-4 mb-6 max-h-32 overflow-y-auto">
              <p className="text-sm text-foreground line-clamp-4">{content.text}</p>
            </div>

            {/* Share Options */}
            <div className="grid grid-cols-4 gap-4 mb-6">
              {shareOptions.map((option) => (
                <button
                  key={option.name}
                  onClick={() => handleShare(option.url)}
                  className="flex flex-col items-center gap-2"
                >
                  <div className={cn(
                    "w-14 h-14 rounded-full flex items-center justify-center text-white",
                    option.color
                  )}>
                    <option.icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs text-muted-foreground">{option.name}</span>
                </button>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={copyToClipboard}
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy Text
              </Button>
              {typeof navigator.share === 'function' && (
                <Button
                  className="flex-1 gradient-primary text-primary-foreground"
                  onClick={handleNativeShare}
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  More Options
                </Button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
