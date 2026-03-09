import type React from "react"

// Componente base para ícones simples
const Icon = ({ children, className = "", ...props }: { children: React.ReactNode; className?: string }) => (
  <span className={`inline-block ${className}`} {...props}>
    {children}
  </span>
)

// Ícones mais usados na aplicação
export const Menu = ({ className = "" }: { className?: string }) => <Icon className={className}>☰</Icon>
export const X = ({ className = "" }: { className?: string }) => <Icon className={className}>✕</Icon>
export const User = ({ className = "" }: { className?: string }) => <Icon className={className}>👤</Icon>
export const LogOut = ({ className = "" }: { className?: string }) => <Icon className={className}>🚪</Icon>
export const Ticket = ({ className = "" }: { className?: string }) => <Icon className={className}>🎫</Icon>
export const DollarSign = ({ className = "" }: { className?: string }) => <Icon className={className}>💰</Icon>
export const Trophy = ({ className = "" }: { className?: string }) => <Icon className={className}>🏆</Icon>
export const Gem = ({ className = "" }: { className?: string }) => <Icon className={className}>💎</Icon>
export const LogIn = ({ className = "" }: { className?: string }) => <Icon className={className}>🔑</Icon>
export const Sparkles = ({ className = "" }: { className?: string }) => <Icon className={className}>✨</Icon>
export const UserPlus = ({ className = "" }: { className?: string }) => <Icon className={className}>👥</Icon>
export const Crown = ({ className = "" }: { className?: string }) => <Icon className={className}>👑</Icon>
export const Eye = ({ className = "" }: { className?: string }) => <Icon className={className}>👁</Icon>
export const EyeOff = ({ className = "" }: { className?: string }) => <Icon className={className}>🙈</Icon>
export const CheckCircle = ({ className = "" }: { className?: string }) => <Icon className={className}>✅</Icon>
export const XCircle = ({ className = "" }: { className?: string }) => <Icon className={className}>❌</Icon>
export const ArrowLeft = ({ className = "" }: { className?: string }) => <Icon className={className}>←</Icon>
export const Loader2 = ({ className = "" }: { className?: string }) => <Icon className={className}>⏳</Icon>
export const ChevronDown = ({ className = "" }: { className?: string }) => <Icon className={className}>▼</Icon>
export const ChevronUp = ({ className = "" }: { className?: string }) => <Icon className={className}>▲</Icon>
export const ChevronRight = ({ className = "" }: { className?: string }) => <Icon className={className}>▶</Icon>
export const ChevronLeft = ({ className = "" }: { className?: string }) => <Icon className={className}>◀</Icon>
export const Plus = ({ className = "" }: { className?: string }) => <Icon className={className}>➕</Icon>
export const Trash2 = ({ className = "" }: { className?: string }) => <Icon className={className}>🗑</Icon>
export const Edit = ({ className = "" }: { className?: string }) => <Icon className={className}>✏️</Icon>
export const Download = ({ className = "" }: { className?: string }) => <Icon className={className}>⬇️</Icon>
export const Upload = ({ className = "" }: { className?: string }) => <Icon className={className}>⬆️</Icon>
export const Copy = ({ className = "" }: { className?: string }) => <Icon className={className}>📋</Icon>
export const Share2 = ({ className = "" }: { className?: string }) => <Icon className={className}>📤</Icon>
export const Clock = ({ className = "" }: { className?: string }) => <Icon className={className}>⏰</Icon>
export const CreditCard = ({ className = "" }: { className?: string }) => <Icon className={className}>💳</Icon>
export const AlertTriangle = ({ className = "" }: { className?: string }) => <Icon className={className}>⚠️</Icon>
export const Banknote = ({ className = "" }: { className?: string }) => <Icon className={className}>💵</Icon>
export const Check = ({ className = "" }: { className?: string }) => <Icon className={className}>✓</Icon>
export const UserIcon = ({ className = "" }: { className?: string }) => <Icon className={className}>👤</Icon>
export const Settings = ({ className = "" }: { className?: string }) => <Icon className={className}>⚙️</Icon>
export const Home = ({ className = "" }: { className?: string }) => <Icon className={className}>🏠</Icon>
export const Search = ({ className = "" }: { className?: string }) => <Icon className={className}>🔍</Icon>
export const Bell = ({ className = "" }: { className?: string }) => <Icon className={className}>🔔</Icon>
export const Mail = ({ className = "" }: { className?: string }) => <Icon className={className}>📧</Icon>
export const Phone = ({ className = "" }: { className?: string }) => <Icon className={className}>📞</Icon>
export const Calendar = ({ className = "" }: { className?: string }) => <Icon className={className}>📅</Icon>
export const Star = ({ className = "" }: { className?: string }) => <Icon className={className}>⭐</Icon>
export const Heart = ({ className = "" }: { className?: string }) => <Icon className={className}>❤️</Icon>
export const Lock = ({ className = "" }: { className?: string }) => <Icon className={className}>🔒</Icon>
export const Unlock = ({ className = "" }: { className?: string }) => <Icon className={className}>🔓</Icon>
export const Info = ({ className = "" }: { className?: string }) => <Icon className={className}>ℹ️</Icon>
export const HelpCircle = ({ className = "" }: { className?: string }) => <Icon className={className}>❓</Icon>
export const MoreHorizontal = ({ className = "" }: { className?: string }) => <Icon className={className}>⋯</Icon>
export const MoreVertical = ({ className = "" }: { className?: string }) => <Icon className={className}>⋮</Icon>
export const Filter = ({ className = "" }: { className?: string }) => <Icon className={className}>🔽</Icon>
export const SortAsc = ({ className = "" }: { className?: string }) => <Icon className={className}>↑</Icon>
export const SortDesc = ({ className = "" }: { className?: string }) => <Icon className={className}>↓</Icon>
export const Refresh = ({ className = "" }: { className?: string }) => <Icon className={className}>🔄</Icon>
export const Save = ({ className = "" }: { className?: string }) => <Icon className={className}>💾</Icon>
export const FileText = ({ className = "" }: { className?: string }) => <Icon className={className}>📄</Icon>
export const Image = ({ className = "" }: { className?: string }) => <Icon className={className}>🖼️</Icon>
export const Video = ({ className = "" }: { className?: string }) => <Icon className={className}>🎥</Icon>
export const Music = ({ className = "" }: { className?: string }) => <Icon className={className}>🎵</Icon>
export const Folder = ({ className = "" }: { className?: string }) => <Icon className={className}>📁</Icon>
export const FolderOpen = ({ className = "" }: { className?: string }) => <Icon className={className}>📂</Icon>
export const ExternalLink = ({ className = "" }: { className?: string }) => <Icon className={className}>🔗</Icon>
export const Link = ({ className = "" }: { className?: string }) => <Icon className={className}>🔗</Icon>
export const Maximize = ({ className = "" }: { className?: string }) => <Icon className={className}>⛶</Icon>
export const Minimize = ({ className = "" }: { className?: string }) => <Icon className={className}>⊟</Icon>
export const Play = ({ className = "" }: { className?: string }) => <Icon className={className}>▶️</Icon>
export const Pause = ({ className = "" }: { className?: string }) => <Icon className={className}>⏸️</Icon>
export const Stop = ({ className = "" }: { className?: string }) => <Icon className={className}>⏹️</Icon>
export const Volume2 = ({ className = "" }: { className?: string }) => <Icon className={className}>🔊</Icon>
export const VolumeX = ({ className = "" }: { className?: string }) => <Icon className={className}>🔇</Icon>
export const Wifi = ({ className = "" }: { className?: string }) => <Icon className={className}>📶</Icon>
export const WifiOff = ({ className = "" }: { className?: string }) => <Icon className={className}>📵</Icon>
export const Battery = ({ className = "" }: { className?: string }) => <Icon className={className}>🔋</Icon>
export const Bluetooth = ({ className = "" }: { className?: string }) => <Icon className={className}>📱</Icon>
export const Camera = ({ className = "" }: { className?: string }) => <Icon className={className}>📷</Icon>
export const Mic = ({ className = "" }: { className?: string }) => <Icon className={className}>🎤</Icon>
export const MicOff = ({ className = "" }: { className?: string }) => <Icon className={className}>🔇</Icon>
export const MapPin = ({ className = "" }: { className?: string }) => <Icon className={className}>📍</Icon>
export const Navigation = ({ className = "" }: { className?: string }) => <Icon className={className}>🧭</Icon>
export const Compass = ({ className = "" }: { className?: string }) => <Icon className={className}>🗺️</Icon>
export const Globe = ({ className = "" }: { className?: string }) => <Icon className={className}>🌍</Icon>
export const Sun = ({ className = "" }: { className?: string }) => <Icon className={className}>☀️</Icon>
export const Moon = ({ className = "" }: { className?: string }) => <Icon className={className}>🌙</Icon>
export const Cloud = ({ className = "" }: { className?: string }) => <Icon className={className}>☁️</Icon>
export const CloudRain = ({ className = "" }: { className?: string }) => <Icon className={className}>🌧️</Icon>
export const Zap = ({ className = "" }: { className?: string }) => <Icon className={className}>⚡</Icon>
export const Flame = ({ className = "" }: { className?: string }) => <Icon className={className}>🔥</Icon>
export const Snowflake = ({ className = "" }: { className?: string }) => <Icon className={className}>❄️</Icon>
export const Thermometer = ({ className = "" }: { className?: string }) => <Icon className={className}>🌡️</Icon>
export const Activity = ({ className = "" }: { className?: string }) => <Icon className={className}>📈</Icon>
export const BarChart = ({ className = "" }: { className?: string }) => <Icon className={className}>📊</Icon>
export const PieChart = ({ className = "" }: { className?: string }) => <Icon className={className}>🥧</Icon>
export const TrendingUp = ({ className = "" }: { className?: string }) => <Icon className={className}>📈</Icon>
export const TrendingDown = ({ className = "" }: { className?: string }) => <Icon className={className}>📉</Icon>
export const Target = ({ className = "" }: { className?: string }) => <Icon className={className}>🎯</Icon>
export const Award = ({ className = "" }: { className?: string }) => <Icon className={className}>🏅</Icon>
export const Medal = ({ className = "" }: { className?: string }) => <Icon className={className}>🏅</Icon>
export const Gift = ({ className = "" }: { className?: string }) => <Icon className={className}>🎁</Icon>
export const ShoppingCart = ({ className = "" }: { className?: string }) => <Icon className={className}>🛒</Icon>
export const ShoppingBag = ({ className = "" }: { className?: string }) => <Icon className={className}>🛍️</Icon>
export const Package = ({ className = "" }: { className?: string }) => <Icon className={className}>📦</Icon>
export const Truck = ({ className = "" }: { className?: string }) => <Icon className={className}>🚚</Icon>

export const QrCode = ({ className = "" }: { className?: string }) => <Icon className={className}>📱</Icon>

export const Users = ({ className = "" }: { className?: string }) => <Icon className={className}>👥</Icon>
export const CalendarClock = ({ className = "" }: { className?: string }) => <Icon className={className}>📅</Icon>
export const Coins = ({ className = "" }: { className?: string }) => <Icon className={className}>🪙</Icon>
export const ArrowDownToLine = ({ className = "" }: { className?: string }) => <Icon className={className}>⬇️</Icon>
export const BadgeDollarSign = ({ className = "" }: { className?: string }) => <Icon className={className}>💰</Icon>
export const Percent = ({ className = "" }: { className?: string }) => <Icon className={className}>%</Icon>
export const Link2 = ({ className = "" }: { className?: string }) => <Icon className={className}>🔗</Icon>
