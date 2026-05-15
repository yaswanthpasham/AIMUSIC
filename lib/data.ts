import {
  Album,
  Bot,
  Disc3,
  Gauge,
  Headphones,
  Home,
  Library,
  Mic2,
  MoonStar,
  Music2,
  Palette,
  Settings,
  Sparkles
} from "lucide-react";

export const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/music-generator", label: "Music", icon: Music2 },
  { href: "/lyrics-generator", label: "Lyrics", icon: Mic2 },
  { href: "/album-cover", label: "Covers", icon: Palette },
  { href: "/player", label: "Player", icon: Disc3 },
  { href: "/library", label: "Library", icon: Library },
  { href: "/mood", label: "Mood", icon: MoonStar },
  { href: "/assistant", label: "Assistant", icon: Bot },
  { href: "/dashboard", label: "AI Studio", icon: Gauge },
  { href: "/settings", label: "Settings", icon: Settings }
];

export const genres = [
  "Cinematic",
  "Lo-fi",
  "EDM",
  "Cyberpunk EDM",
  "Telugu Piano",
  "Telugu Folk Fusion",
  "Synthwave",
  "Orchestral",
  "Ambient",
  "Trap",
  "Carnatic Fusion"
];

export const moods = [
  { name: "Happy", color: "#F59E0B", accent: "#34D399", bpm: 124 },
  { name: "Sad", color: "#60A5FA", accent: "#A78BFA", bpm: 72 },
  { name: "Energetic", color: "#EC4899", accent: "#F97316", bpm: 150 },
  { name: "Calm", color: "#22D3EE", accent: "#34D399", bpm: 82 },
  { name: "Sleep", color: "#818CF8", accent: "#94A3B8", bpm: 58 },
  { name: "Focus", color: "#14B8A6", accent: "#38BDF8", bpm: 96 },
  { name: "Romantic", color: "#FB7185", accent: "#FBBF24", bpm: 88 },
  { name: "Dark", color: "#A855F7", accent: "#EF4444", bpm: 118 }
];

export const promptExamples = [
  "A sad cinematic synthwave ballad with soft female vocals, rain textures, emotional piano, and a huge final chorus",
  "Telugu folk fusion love song with cinematic percussion, flute, warm male vocal, and festival energy",
  "Cyberpunk soundtrack with futuristic AI vocals, heavy bass pulses, neon synths, and an explosive hook",
  "Orchestral trailer song about rising from darkness with choir-like vocals, strings, taiko drums, and heroic climax"
];

export const coverStyles = [
  "Cyberpunk",
  "Anime",
  "Synthwave",
  "Futuristic",
  "Neon Noir",
  "Space Aesthetic"
];

export const libraryTracks = [
  {
    title: "Neural Rain Sonata",
    mood: "Calm",
    genre: "Lo-fi",
    duration: "2:44",
    color: "#22D3EE"
  },
  {
    title: "Hyderabad Afterlight",
    mood: "Romantic",
    genre: "Telugu Piano",
    duration: "3:16",
    color: "#FB7185"
  },
  {
    title: "Chrome Pulse Ritual",
    mood: "Energetic",
    genre: "Cyberpunk EDM",
    duration: "4:02",
    color: "#EC4899"
  },
  {
    title: "Orbit Study Signal",
    mood: "Focus",
    genre: "Ambient",
    duration: "5:11",
    color: "#34D399"
  },
  {
    title: "Moon Gate Hook",
    mood: "Dark",
    genre: "Trap",
    duration: "2:28",
    color: "#A855F7"
  },
  {
    title: "Velvet Supernova",
    mood: "Happy",
    genre: "Synthwave",
    duration: "3:35",
    color: "#F59E0B"
  }
];

export const dashboardStats = [
  { label: "Songs Generated", value: "128", delta: "+24%", color: "#22D3EE" },
  { label: "Lyric Drafts", value: "342", delta: "+18%", color: "#EC4899" },
  { label: "Cover Renders", value: "76", delta: "+31%", color: "#F59E0B" },
  { label: "AI Sessions", value: "51h", delta: "+12%", color: "#34D399" }
];

export const studioHistory = [
  "Prompt captured / cinematic lo-fi rain music",
  "Lyrics refined / multilingual chorus draft",
  "Cover rendered / neon noir audio core",
  "Music blueprint queued / cyberpunk EDM",
  "Mood reactor set / Focus at 96 BPM"
];

export const assistantIdeas = [
  "Suggest chords for a futuristic Telugu hook",
  "Improve these lyrics with a darker chorus",
  "Generate a melody contour for synthwave",
  "Remix this idea into cinematic trap"
];

export const featureModules = [
  {
    title: "AI Music Engine",
    copy: "Prompt-driven song concepts, mood control, arrangement logic, and animated generation states.",
    icon: Sparkles
  },
  {
    title: "Orbital Player",
    copy: "A Web Audio powered playback chamber with reactive equalizers, circular transport, and synth preview.",
    icon: Headphones
  },
  {
    title: "Visual Identity Lab",
    copy: "Album-cover art direction, holographic previews, prompt memory, and cinematic gallery states.",
    icon: Album
  },
  {
    title: "Neural Assistant",
    copy: "A composing companion for chords, hooks, lyrics, moods, and production direction.",
    icon: Bot
  }
];
