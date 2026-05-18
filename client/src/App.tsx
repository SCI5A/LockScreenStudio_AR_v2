import { useState, useEffect, useRef, useCallback } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Moon, Sun, Play, Square, Upload, Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import "./App.css";

interface Notification {
  id: string;
  app: string;
  title: string;
  message: string;
  icon: string;
  time: string;
}

export default function App() {
  // Theme state
  const [isDark, setIsDark] = useState(true);

  // File uploads
  const [backgroundFile, setBackgroundFile] = useState<File | null>(null);
  const [backgroundPreview, setBackgroundPreview] = useState<string>("");
  const [backgroundType, setBackgroundType] = useState<"image" | "video">("image");
  const [musicFile, setMusicFile] = useState<File | null>(null);
  const [notificationSoundFile, setNotificationSoundFile] = useState<File | null>(null);

  // Time and date
  const [currentTime, setCurrentTime] = useState(new Date());
  const [customTime, setCustomTime] = useState<string>("");
  const [isRunning, setIsRunning] = useState(false);

  // Notifications
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      app: "الرسائل",
      title: "سارة",
      message: "هلا! راح تجي الليلة؟",
      icon: "💬",
      time: "الآن",
    },
    {
      id: "2",
      app: "البريد",
      title: "النشرة الأسبوعية",
      message: "ملخص أخبار الأسبوع جاهز للقراءة...",
      icon: "✉️",
      time: "الآن",
    },
  ]);

  const [displayedNotifications, setDisplayedNotifications] = useState<Notification[]>([]);
  const [newNotif, setNewNotif] = useState({
    app: "",
    title: "",
    message: "",
    icon: "🔔",
  });

  const audioRef = useRef<HTMLAudioElement>(null);
  const musicRef = useRef<HTMLAudioElement>(null);

  // Update time
  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      if (customTime) {
        const [hours, minutes] = customTime.split(":").map(Number);
        const newDate = new Date(currentTime);
        newDate.setHours(hours, minutes);
        setCurrentTime(newDate);
      } else {
        setCurrentTime(new Date());
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, customTime, currentTime]);

  // Show notifications sequentially
  useEffect(() => {
    if (!isRunning) return;

    setDisplayedNotifications([]);
    const timeouts = notifications.map((notif, index) =>
      setTimeout(() => {
        setDisplayedNotifications((prev) => [...prev, notif]);
        playNotificationSound();
      }, index * 3000)
    );

    return () => timeouts.forEach(t => clearTimeout(t));
  }, [isRunning, notifications]);

  // Handle background upload
  const handleBackgroundUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBackgroundFile(file);
      const url = URL.createObjectURL(file);
      setBackgroundPreview(url);
      setBackgroundType(file.type.startsWith("video") ? "video" : "image");
      toast.success("تم رفع الخلفية بنجاح");
    }
  };

  // Handle music upload
  const handleMusicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMusicFile(file);
      const url = URL.createObjectURL(file);
      if (musicRef.current) {
        musicRef.current.src = url;
      }
      toast.success("تم رفع الموسيقى بنجاح");
    }
  };

  // Handle notification sound upload
  const handleNotificationSoundUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNotificationSoundFile(file);
      const url = URL.createObjectURL(file);
      if (audioRef.current) {
        audioRef.current.src = url;
      }
      toast.success("تم رفع صوت الإشعار بنجاح");
    }
  };

  // Play notification sound
  const playNotificationSound = () => {
    if (audioRef.current && notificationSoundFile) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    } else if (!notificationSoundFile) {
      // Play default notification sound using Web Audio API
      playDefaultNotificationSound();
    }
  };

  // Play default notification sound
  const playDefaultNotificationSound = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = "sine";

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.15);
    } catch (e) {
      // Fallback if Web Audio API is not available
    }
  };

  // Add notification
  const addNotification = () => {
    if (newNotif.app && newNotif.title && newNotif.message) {
      const notif: Notification = {
        id: Date.now().toString(),
        ...newNotif,
        time: "الآن",
      };
      setNotifications([...notifications, notif]);
      setNewNotif({ app: "", title: "", message: "", icon: "🔔" });
      toast.success("تم إضافة الإشعار");
    } else {
      toast.error("يرجى ملء جميع الحقول");
    }
  };

  // Remove notification
  const removeNotification = (id: string) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  // Format time
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("ar-SA", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  // Format date
  const formatDate = (date: Date) => {
    const gregorian = date.toLocaleDateString("ar-SA", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const hijri = new Intl.DateTimeFormat("ar-SA-u-nu-arab", {
      day: "numeric",
      month: "long",
      year: "numeric",
      calendar: "islamic-umalqura",
    }).format(date);

    return { gregorian, hijri };
  };

  const { gregorian, hijri } = formatDate(currentTime);

  return (
    <div className={`app-container ${isDark ? "dark" : "light"}`}>
      <Toaster />
      <audio ref={audioRef} />
      <audio ref={musicRef} loop />

      <div className="app-layout">
        {/* Preview Section */}
        <div className="preview-section">
          {/* Background */}
          <div className="preview-background">
            {backgroundPreview && backgroundType === "video" ? (
              <video
                src={backgroundPreview}
                autoPlay
                loop
                muted
                className="background-media"
              />
            ) : backgroundPreview ? (
              <img src={backgroundPreview} alt="background" className="background-media" />
            ) : (
              <div className="background-placeholder">
                <div className="placeholder-text">لا توجد خلفية</div>
              </div>
            )}
            <div className="background-overlay" />
          </div>

          {/* iPhone Frame */}
          <div className="iphone-frame">
            <div className="iphone-notch" />

            {/* Lock Screen Content */}
            <div className="lockscreen-content">
              {/* Time */}
              <div className="time-display">
                <div className="time-value">{formatTime(currentTime)}</div>
                <div className="date-display">
                  <div>{gregorian}</div>
                  <div className="hijri-date">{hijri}</div>
                </div>
              </div>

              {/* Notifications */}
              <div className="notifications-container">
            {displayedNotifications.slice(0, 3).map((notif) => (
              <div key={notif.id} className="notification-item">
                <div className="notification-icon">{notif.icon}</div>
                <div className="notification-content">
                  <div className="notification-app">{notif.app}</div>
                  <div className="notification-title">{notif.title}</div>
                  <div className="notification-message">{notif.message}</div>
                </div>
              </div>
            ))}
              </div>

              {/* Home Indicator */}
              <div className="home-indicator" />
            </div>
          </div>
        </div>

        {/* Control Panel */}
        <div className="control-panel">
          <div className="panel-header">
            <h1>🎛 لوحة التحكم</h1>
            <Button
              size="icon"
              variant="outline"
              onClick={() => setIsDark(!isDark)}
              className="theme-toggle"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
          </div>

          <Tabs defaultValue="background" className="panel-tabs">
            <TabsList className="w-full">
              <TabsTrigger value="background" className="flex-1">
                الخلفية
              </TabsTrigger>
              <TabsTrigger value="notifications" className="flex-1">
                الإشعارات
              </TabsTrigger>
              <TabsTrigger value="media" className="flex-1">
                الصوت
              </TabsTrigger>
              <TabsTrigger value="time" className="flex-1">
                الوقت
              </TabsTrigger>
            </TabsList>

            {/* Background Tab */}
            <TabsContent value="background" className="tab-content">
              <Card className="p-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">رفع خلفية</label>
                  <Input
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleBackgroundUpload}
                    className="cursor-pointer"
                  />
                </div>
                {backgroundFile && (
                  <div className="flex items-center justify-between p-2 bg-muted rounded">
                    <span className="text-sm">{backgroundFile.name}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setBackgroundFile(null);
                        setBackgroundPreview("");
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </Card>
            </TabsContent>

            {/* Notifications Tab */}
            <TabsContent value="notifications" className="tab-content">
              <Card className="p-4 space-y-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium">اسم التطبيق</label>
                  <Input
                    placeholder="مثال: الرسائل"
                    value={newNotif.app}
                    onChange={(e) => setNewNotif({ ...newNotif, app: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium">العنوان</label>
                  <Input
                    placeholder="مثال: سارة"
                    value={newNotif.title}
                    onChange={(e) => setNewNotif({ ...newNotif, title: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium">الرسالة</label>
                  <Textarea
                    placeholder="نص الرسالة..."
                    value={newNotif.message}
                    onChange={(e) => setNewNotif({ ...newNotif, message: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium">الأيقونة</label>
                  <Input
                    placeholder="emoji"
                    maxLength={2}
                    value={newNotif.icon}
                    onChange={(e) => setNewNotif({ ...newNotif, icon: e.target.value })}
                  />
                </div>

                <Button onClick={addNotification} className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  إضافة إشعار
                </Button>

                {/* Notifications List */}
                <div className="space-y-2 mt-4">
                  <h3 className="font-medium text-sm">الإشعارات المضافة</h3>
                  {notifications.map((notif) => (
                    <div key={notif.id} className="flex items-center justify-between p-2 bg-muted rounded">
                      <span className="text-sm">
                        {notif.icon} {notif.app}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeNotification(notif.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </Card>
            </TabsContent>

            {/* Media Tab */}
            <TabsContent value="media" className="tab-content">
              <Card className="p-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">الموسيقى الخلفية</label>
                  <Input
                    type="file"
                    accept="audio/*"
                    onChange={handleMusicUpload}
                    className="cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">صوت الإشعارات</label>
                  <Input
                    type="file"
                    accept="audio/*"
                    onChange={handleNotificationSoundUpload}
                    className="cursor-pointer"
                  />
                </div>

                {musicFile && (
                  <div className="flex items-center justify-between p-2 bg-muted rounded">
                    <span className="text-sm">🎵 {musicFile.name}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setMusicFile(null);
                        if (musicRef.current) {
                          musicRef.current.src = "";
                          musicRef.current.pause();
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}

                {notificationSoundFile && (
                  <div className="flex items-center justify-between p-2 bg-muted rounded">
                    <span className="text-sm">🔔 {notificationSoundFile.name}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setNotificationSoundFile(null);
                        if (audioRef.current) {
                          audioRef.current.src = "";
                          audioRef.current.pause();
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </Card>
            </TabsContent>

            {/* Time Tab */}
            <TabsContent value="time" className="tab-content">
              <Card className="p-4 space-y-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium">ضبط الوقت</label>
                  <Input
                    type="time"
                    value={customTime}
                    onChange={(e) => setCustomTime(e.target.value)}
                  />
                </div>

                <div className="text-sm text-muted-foreground">
                  <p>الوقت الحالي: {formatTime(currentTime)}</p>
                  <p>التاريخ: {gregorian}</p>
                  <p>التاريخ الهجري: {hijri}</p>
                </div>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Play/Stop Buttons */}
          <div className="panel-actions">
            {!isRunning ? (
              <Button
                onClick={() => {
                  setDisplayedNotifications([]);
                  setIsRunning(true);
                  if (musicRef.current && musicFile) {
                    musicRef.current.currentTime = 0;
                    musicRef.current.play().catch(() => {});
                  }
                }}
                className="w-full"
                size="lg"
              >
                <Play className="w-4 h-4 mr-2" />
                ابدأ العرض
              </Button>
            ) : (
              <Button
                onClick={() => {
                  setIsRunning(false);
                  if (musicRef.current) {
                    musicRef.current.pause();
                    musicRef.current.currentTime = 0;
                  }
                }}
                variant="destructive"
                className="w-full"
                size="lg"
              >
                <Square className="w-4 h-4 mr-2" />
                إيقاف
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
