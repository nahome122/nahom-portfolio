import {
  Box,
  Cloud,
  Code2,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Layers,
  Layout,
  MonitorSmartphone,
  Server,
  Shield,
  Terminal,
  Wrench,
} from "lucide-react";

export const SKILL_CATEGORIES = [
  "Frontend Development",
  "Backend Development",
  "Database",
  "Programming Languages",
  "Tools and Technologies",
];

export const SKILL_ICON_OPTIONS = [
  { key: "code", label: "Code", Icon: Code2 },
  { key: "layout", label: "UI / Layout", Icon: Layout },
  { key: "component", label: "Components", Icon: Layers },
  { key: "smartphone", label: "Mobile / Responsive", Icon: MonitorSmartphone },
  { key: "server", label: "Server / API", Icon: Server },
  { key: "database", label: "Database", Icon: Database },
  { key: "terminal", label: "Language / CLI", Icon: Terminal },
  { key: "git-branch", label: "Git / VCS", Icon: GitBranch },
  { key: "globe", label: "Web", Icon: Globe },
  { key: "cloud", label: "Cloud", Icon: Cloud },
  { key: "shield", label: "Security / Auth", Icon: Shield },
  { key: "cpu", label: "Architecture", Icon: Cpu },
  { key: "box", label: "Containers / Packages", Icon: Box },
  { key: "wrench", label: "Tooling", Icon: Wrench },
];

const ICON_MAP = Object.fromEntries(
  SKILL_ICON_OPTIONS.map((item) => [item.key, item.Icon])
);

export function SkillIcon({ name, size = 20 }) {
  const Icon = ICON_MAP[name] || Code2;
  return <Icon size={size} />;
}
