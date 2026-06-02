import { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  TouchableOpacity, ActivityIndicator
} from 'react-native';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import api from '../../services/api';
import { Sessao } from '../../types';

export default function SessoesScreen() {
  const router = useRouter();
  const { filmeId, titulo } = useLocalSearchParams<{ filmeId: string; titulo: string }>();
  const [sessoes, setSessoes] = useState<Sessao[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      // Definimos loading como true sempre que a tela ganha foco
      setLoading(true);
      
      const carregarSessoes = async () => {
        try {
          const res = await api.get('/sessoes');
          const filtered = filmeId
            ? res.data.filter((s: Sessao) => String(s.filmeId) === filmeId)
            : res.data;
          setSessoes(filtered);
        } catch (error) {
          console.error("Erro ao carregar sessões", error);
        } finally {
          setLoading(false);
        }
      };

      carregarSessoes();
    }, [filmeId]) // Se o filmeId mudar, recarrega
  );

  if (loading) return <ActivityIndicator style={styles.loader} size="large" color="#e50914" />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎟️ Sessões</Text>
      {titulo && <Text style={styles.subtitle}>{titulo}</Text>}

      {sessoes.length === 0
        ? <Text style={styles.empty}>Nenhuma sessão disponível</Text>
        : (
          <FlatList
            data={sessoes}
            keyExtractor={item => String(item.id)}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.card}
                onPress={() => router.push({
                  pathname: '/(app)/compra',
                  params: {
                    sessaoId: item.id,
                    titulo: item.filme?.titulo || titulo || '',
                    data: item.data,
                    valor: item.valorIngresso,
                    sala: item.sala?.numero || String(item.salaId),
                  }
                })}
              >
                <Text style={styles.cardDate}>
                  📅 {new Date(item.data).toLocaleString('pt-BR')}
                </Text>
                <Text style={styles.cardSala}>
                  Sala: {item.sala?.numero || item.salaId}
                </Text>
                <Text style={styles.cardValor}>
                  R$ {Number(item.valorIngresso).toFixed(2)}
                </Text>
                <Text style={styles.cardAction}>Comprar ingresso →</Text>
              </TouchableOpacity>
            )}
            contentContainerStyle={{ paddingBottom: 24 }}
          />
        )
      }
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a', padding: 16 },
  loader: { flex: 1, backgroundColor: '#0f0f1a', justifyContent: 'center' }, // Adicionado centralização
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 4, marginTop: 8 },
  subtitle: { fontSize: 16, color: '#aaa', marginBottom: 16 },
  empty: { color: '#888', textAlign: 'center', marginTop: 40, fontSize: 16 },
  card: { backgroundColor: '#1e1e2e', borderRadius: 12, padding: 16, marginBottom: 12 },
  cardDate: { fontSize: 16, color: '#fff', marginBottom: 4 },
  cardSala: { fontSize: 14, color: '#aaa', marginBottom: 4 },
  cardValor: { fontSize: 18, fontWeight: 'bold', color: '#4caf50' },
  cardAction: { fontSize: 14, color: '#e50914', marginTop: 8, fontWeight: 'bold' },
});