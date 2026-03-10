import { useState, useEffect, useCallback } from "react";

export const useDashboardData = (apiUrl, user) => {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(!user);
  const [timeLeft, setTimeLeft] = useState(9000); // Default countdown

  const fetchDashboardData = useCallback(async () => {
    try {
      setError(null);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication required");

      const res = await fetch(`${apiUrl}/api/voters/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to load dashboard data");
      }

      await res.json(); // Not used now, but retained for future data
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, [apiUrl]);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 60000);
    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs}h ${mins}m ${secs}s`;
  };

  return { loading, error, timeLeft, formatTime, setError };
};
