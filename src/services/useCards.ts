import { useState, useEffect, useCallback } from 'react';
import { cardsAPI, categoriesAPI, banksAPI } from './api';
import { CreditCard as CreditCardType } from '../data/creditCards';

// Fetches from `/api/cards` (MongoDB via Express when the server is configured).
export function useCards() {
  const [cards, setCards] = useState<CreditCardType[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [banks, setBanks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all data in parallel
      const [cardsRes, categoriesRes, banksRes] = await Promise.all([
        cardsAPI.getAll({ limit: 200 }),
        categoriesAPI.getAll(),
        banksAPI.getAll(),
      ]);

      if (cardsRes.success && cardsRes.data) {
        setCards(cardsRes.data);
      }

      if (categoriesRes.success && categoriesRes.data) {
        setCategories(categoriesRes.data);
      }

      if (banksRes.success && banksRes.data) {
        setBanks(banksRes.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  return {
    cards,
    categories,
    banks,
    loading,
    error,
    refetch: fetchAllData,
  };
}

// Use this hook to fetch cards with filters
export function useFilteredCards(filters: {
  category?: string;
  bank?: string;
  tier?: string;
  network?: string;
  search?: string;
  sortBy?: string;
}) {
  const [cards, setCards] = useState<CreditCardType[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCards = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await cardsAPI.getAll(filters);

      if (response.success && response.data) {
        setCards(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch cards');
      console.error('Error fetching cards:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  return {
    cards,
    loading,
    error,
    refetch: fetchCards,
  };
}
