import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ingresso } from '../types';
import api from '../services/api'; // Certifique-se de importar sua instância do axios

const STORAGE_KEY = 'ingressos_locais';

type TicketState = {
  ingressos: Ingresso[];
  loadIngressos: () => Promise<void>;
  saveIngresso: (ingresso: Ingresso) => Promise<void>;
  clearIngressos: () => Promise<void>;
};

export const useTicketStore = create<TicketState>((set, get) => ({
  ingressos: [],

  loadIngressos: async () => {
    try {
      // 1. TENTA BUSCAR DA API (A VERDADE DO BANCO DE DADOS)
      const res = await api.get('/ingressos');
      const data = res.data;
      
      // 2. ATUALIZA O ESTADO E O CACHE LOCAL COM O QUE VEIO DA API
      set({ ingressos: data });
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      
    } catch (error) {
      console.error('Erro ao buscar ingressos da API, usando cache local:', error);
      
      // 3. SE FALHAR (SEM INTERNET), CARREGA DO CACHE LOCAL
      const localData = await AsyncStorage.getItem(STORAGE_KEY);
      if (localData) set({ ingressos: JSON.parse(localData) });
    }
  },

  saveIngresso: async (ingresso) => {
    try {
      // Nota: Idealmente, o saveIngresso também deveria atualizar o estado 
      // baseado na resposta da API, mas seguiremos sua lógica de append:
      const current = get().ingressos;
      const updated = [...current, ingresso];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      set({ ingressos: updated });
    } catch (error) {
      console.error('Erro ao salvar ingresso local', error);
    }
  },

  clearIngressos: async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    set({ ingressos: [] });
  },
}));