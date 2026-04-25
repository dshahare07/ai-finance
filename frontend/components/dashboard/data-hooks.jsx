"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers";
import { api } from "@/services/api";

export function useApiData(path, initialValue = null) {
  const { token } = useAuth();
  const [data, setData] = useState(initialValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    if (!token) return;
    try {
      setLoading(true);
      setError("");
      const response = await api.get(path, token);
      setData(response);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [path, token]);

  return { data, setData, loading, error, refresh: fetchData };
}
