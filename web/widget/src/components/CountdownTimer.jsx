import { useState, useEffect } from "preact/hooks";

export default function CountdownTimer({ shop }) {
    const [timer, setTimer] = useState(null);
    const [timeLeft, setTimeLeft] = useState(null);
    const [loading, setLoading] = useState(true);

    // Fetch timer data
    useEffect(() => {
        async function fetchTimer() {
            try {
                // Using App Proxy path: /apps/widget/timer
                // This forwards to /api/widget/timer on our backend
                const res = await fetch(`/apps/widget/timer?shop=${shop}`);
                if (res.ok) {
                    const data = await res.json();
                    setTimer(data);
                } else {
                    console.error("Failed to fetch timer:", res.statusText);
                }
            } catch (err) {
                console.error("Failed to fetch timer:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchTimer();
    }, [shop]);

    // Countdown Logic
    useEffect(() => {
        if (!timer) return;

        const calculateTimeLeft = () => {
            const end = new Date(timer.endDate).getTime();
            const now = new Date().getTime();
            const difference = end - now;

            if (difference > 0) {
                setTimeLeft({
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                    minutes: Math.floor((difference / 1000 / 60) % 60),
                    seconds: Math.floor((difference / 1000) % 60),
                    total: difference,
                });
            } else {
                setTimeLeft(null);
            }
        };

        calculateTimeLeft();
        const interval = setInterval(calculateTimeLeft, 1000);

        return () => clearInterval(interval);
    }, [timer]);

    if (loading || !timer || !timeLeft) return null;

    const { displayOptions, urgencySettings } = timer;

    // Ensure accurate type comparison
    const notifyAtMinutes = Number(urgencySettings?.notifyAtMinutes || 0);
    const minutesLeft = timeLeft.total / 60000;
    const isUrgent = notifyAtMinutes > 0 && minutesLeft <= notifyAtMinutes;

    let containerStyle = {
        backgroundColor: displayOptions.backgroundColor,
        color: displayOptions.textColor,
        fontSize: displayOptions.fontSize,
        padding: "10px",
        borderRadius: "5px",
        textAlign: "center",
        boxSizing: "border-box", // Ensure padding doesn't overflow width
        animation: isUrgent && urgencySettings.visualEffect === "pulse" ? "countdown-pulse 1s infinite" : "none",
        border: "1px solid transparent", // Prevent layout shift during animation
    };

    // Handle Positioning
    if (displayOptions.position === "top-bar") {
        containerStyle = {
            ...containerStyle,
            position: "fixed",
            top: "0",
            left: "0",
            width: "100%",
            zIndex: "9999",
            borderRadius: "0", // Square active corners for top bar
            margin: "0",
        };
        // Add a spacer to body to prevent content overlap? 
        // For simplicity, we just overlay. User can adjust via CSS if needed.
    } else {
        // Product Page (Default) - inline block style
        containerStyle = {
            ...containerStyle,
            marginTop: "10px",
            marginBottom: "10px",
            width: "100%", // Take full width of parent container
        };
    }

    // Unique keyframe name to avoid conflicts
    const styles = `
    @keyframes countdown-pulse {
      0% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.8; transform: scale(1.02); }
      100% { opacity: 1; transform: scale(1); }
    }
  `;

    return (
        <div style={containerStyle}>
            <style>{styles}</style>
            <div style={{ fontWeight: "bold", marginBottom: "5px" }}>{timer.description}</div>
            <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
                <span>{timeLeft.days}d</span>
                <span>{timeLeft.hours}h</span>
                <span>{timeLeft.minutes}m</span>
                <span>{timeLeft.seconds}s</span>
            </div>
            {/* Debugging for user if in specific dev mode could go here, but omitted for prod */}
        </div>
    );
}
