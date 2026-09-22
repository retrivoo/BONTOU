import {
  Target, BookOpen, Dumbbell, Music, Code, Palette, Languages, Heart,
  Brain, Footprints, Apple, Droplets, Sparkles, Gamepad2, Bike, PenLine,
  Coffee, Sun, Moon, Leaf, Trophy, Sword, Flame, Star, Crown, Zap,
  Award, Medal, Sprout, Diamond, TrendingUp, Compass, Rocket, Pencil,
  Route, Activity, Scale,
} from "lucide-react";

const MAP = {
  Target, BookOpen, Dumbbell, Music, Code, Palette, Languages, Heart,
  Brain, Footprints, Apple, Droplets, Sparkles, Gamepad2, Bike, PenLine,
  Coffee, Sun, Moon, Leaf, Trophy, Sword, Flame, Star, Crown, Zap,
  Award, Medal, Sprout, Diamond, TrendingUp, Compass, Rocket, Pencil,
  Route, Activity, Scale,
};

export default function DynamicIcon({ name, className, style }) {
  const Icon = MAP[name] || Target;
  return <Icon className={className} style={style} aria-hidden="true" />;
}

export const ICON_CHOICES = Object.keys(MAP);