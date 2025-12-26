import { useState, useEffect, useCallback } from 'react';
import { hotelsAPI } from '../services/api';

export const useHotels = () => {
  const [hotels, setHotels] = useState([]);
  const [filteredHotels, setFilteredHotels] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    city: '',
    sortBy: 'rating',
    sortOrder: 'desc',
    search: ''
  });

  // Загрузка отелей и городов
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Загружаем города
        const citiesResponse = await hotelsAPI.getCities();
        setCities(citiesResponse.data);
        
        // Загружаем отели
        const hotelsResponse = await hotelsAPI.getAll();
        setHotels(hotelsResponse.data);
        setFilteredHotels(hotelsResponse.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Ошибка при загрузке данных');
        console.error('Ошибка загрузки:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Фильтрация и сортировка
  const applyFilters = useCallback(() => {
    let result = [...hotels];

    // Фильтрация по городу
    if (filters.city) {
      result = result.filter(hotel => 
        hotel.city.toLowerCase() === filters.city.toLowerCase()
      );
    }

    // Поиск по названию
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      result = result.filter(hotel =>
        hotel.name.toLowerCase().includes(searchTerm)
      );
    }

    // Сортировка
    result.sort((a, b) => {
      let valueA, valueB;
      
      switch (filters.sortBy) {
        case 'name':
          valueA = a.name.toLowerCase();
          valueB = b.name.toLowerCase();
          break;
        case 'rating':
          valueA = a.rating || 0;
          valueB = b.rating || 0;
          break;
        default:
          return 0;
      }

      if (filters.sortOrder === 'asc') {
        return valueA > valueB ? 1 : -1;
      } else {
        return valueA < valueB ? 1 : -1;
      }
    });

    setFilteredHotels(result);
  }, [hotels, filters]);

  // Применяем фильтры при их изменении
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  // Фильтрация отелей по городу (для быстрой фильтрации без перезагрузки)
  const filterByCity = async (city) => {
    try {
      setLoading(true);
      
      if (!city) {
        // Если город не выбран, загружаем все отели
        const response = await hotelsAPI.getAll();
        setHotels(response.data);
      } else {
        // Загружаем отели по городу
        const response = await hotelsAPI.getByCity(city);
        setHotels(response.data);
      }
    } catch (err) {
      setError('Ошибка при фильтрации отелей');
      console.error('Ошибка фильтрации:', err);
    } finally {
      setLoading(false);
    }
  };

  return {
    hotels: filteredHotels,
    cities,
    loading,
    error,
    filters,
    setFilters,
    filterByCity,
    totalHotels: hotels.length,
    filteredCount: filteredHotels.length
  };
};