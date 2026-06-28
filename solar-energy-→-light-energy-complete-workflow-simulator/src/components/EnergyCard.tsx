import { 
  Sun, 
  Wind, 
  Droplet, 
  Flame, 
  Atom, 
  Leaf, 
  Battery, 
  Cog, 
  Plug, 
  CheckCircle2,
  Lock
} from "lucide-react";
import React from "react";
import { motion } from "motion/react";
import { EnergySource } from "../data";

// Custom dynamic icon renderer helper
const IconMap: { [key: string]: React.ComponentType<any> } = {
  Sun,
  Wind,
  Droplet,
  Flame,
  Atom,
  Leaf,
  Battery,
  Cog,
  Plug
};

interface EnergyCardProps {
  key?: string | number;
  source: EnergySource;
  isSelected: boolean;
  onClick: () => void;
  index: number;
}

export default function EnergyCard({ source, isSelected, onClick, index }: EnergyCardProps) {
  const IconComponent = IconMap[source.iconName] || Plug;

  return (
    <motion.button
      id={`energy-card-${source.id}`}
      onClick={onClick}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      whileHover={{ y: -3, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`
        relative w-full text-left p-4.5 rounded-2xl transition-all duration-300 cursor-pointer
        backdrop-blur-xl overflow-hidden text-zinc-900 dark:text-zinc-100 border
        ${isSelected 
          ? "bg-white/70 dark:bg-zinc-900/40 shadow-[0_0_15px_rgba(251,191,36,0.06)]"
          : "bg-white/15 dark:bg-white/5 hover:bg-white/30 dark:hover:bg-white/10 border-zinc-200/40 dark:border-white/10"
        }
      `}
      style={{
        borderColor: isSelected ? source.glowColor : "rgba(255, 255, 255, 0.1)",
        boxShadow: isSelected ? `0 0 18px ${source.glowColor}25, inset 0 0 10px rgba(255, 255, 255, 0.05)` : undefined
      }}
    >
      {/* Background Decorative Ambient Glow (Only active when selected) */}
      {isSelected && (
        <span 
          className="absolute -right-10 -bottom-10 w-24 h-24 rounded-full filter blur-xl opacity-30 pointer-events-none transition-all duration-500"
          style={{
            background: source.glowColor
          }}
        />
      )}

      <div className="flex items-center space-x-3.5 relative z-10">
        {/* Animated Icon Circle Container */}
        <div 
          className={`
            w-11 h-11 rounded-xl flex items-center justify-center border transition-all duration-300
            ${isSelected ? "text-white" : source.textColor}
          `}
          style={{
            background: isSelected 
              ? `linear-gradient(135deg, ${source.glowColor.replace("0.8", "1")}, ${source.glowColor.replace("0.8", "0.6")})`
              : "rgba(120,120,120,0.06)",
            borderColor: isSelected ? "transparent" : "rgba(120,120,120,0.15)"
          }}
        >
          {isSelected ? (
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            >
              <IconComponent className="w-5 h-5 drop-shadow-sm" />
            </motion.div>
          ) : (
            <IconComponent className="w-5 h-5" />
          )}
        </div>

        {/* Text Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm sm:text-base tracking-tight truncate">
              {source.name}
            </h3>
            {isSelected && (
              <motion.span 
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-xs font-semibold px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: `${source.glowColor.replace("0.8", "0.15")}`,
                  color: source.glowColor.replace("0.8", "1")
                }}
              >
                Active
              </motion.span>
            )}
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans mt-0.5 leading-normal line-clamp-2">
            {source.description}
          </p>
        </div>
      </div>

      {/* Progress flow bar at the bottom edges of the card if selected */}
      {isSelected && (
        <span 
          className="absolute bottom-0 left-0 h-1 bg-gradient-to-r"
          style={{
            width: "100%",
            backgroundImage: `linear-gradient(to right, transparent, ${source.glowColor}, transparent)`,
            animation: "pulse 2s infinite"
          }}
        />
      )}
    </motion.button>
  );
}
